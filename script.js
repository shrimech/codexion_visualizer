const SAMPLE_LOGS = `0 1 has taken a dongle
1 1 has taken a dongle
1 1 is compiling
201 1 is debugging
401 1 is refactoring
402 2 has taken a dongle
403 2 has taken a dongle
403 2 is compiling
603 2 is debugging
803 2 is refactoring
1204 3 burned out`;

let zoomFactor = 1;

function setMessage(text, type = 'info') {
    const message = document.getElementById('chart-message');
    if (!message) return;
    message.textContent = text;
    message.dataset.status = type;
    message.style.color = type === 'danger' ? '#f56a6a' : type === 'success' ? '#72d0a1' : 'var(--muted)';
}

function updateZoomLevel() {
    const zoomLevelDisplay = document.getElementById('zoom-level');
    zoomLevelDisplay.textContent = `${zoomFactor.toFixed(1)}x`;
}

function parseLogs(logs) {
    const lines = logs.split('\n').map(line => line.trim()).filter(Boolean);
    const actions = [];
    const regex = /^(\d+)\s+(\d+)\s+(.+)$/;

    if (lines.length === 0) {
        return actions;
    }

    let previousTimestamp = -1;

    for (const line of lines) {
        const match = line.match(regex);
        if (!match) {
            throw new Error(`Malformed log: "${line}". Expected: <timestamp> <coder_number> <action>`);
        }

        const timestamp = Number(match[1]);
        const coder = Number(match[2]);
        const action = match[3].trim();

        if (!Number.isInteger(timestamp) || timestamp < 0 || !Number.isInteger(coder) || coder < 1) {
            throw new Error(`Invalid timestamp or coder number in log: "${line}".`);
        }

        if (timestamp < previousTimestamp) {
            throw new Error('Timestamps must be in ascending order.');
        }
        previousTimestamp = timestamp;

        actions.push({
            start: timestamp,
            end: null,
            coder,
            action,
        });
    }

    const lastActionByCoder = new Map();

    for (const action of actions) {
        const previousAction = lastActionByCoder.get(action.coder);
        if (previousAction && previousAction.end === null) {
            previousAction.end = action.start;
        }
        lastActionByCoder.set(action.coder, action);
    }

    const durations = actions.filter(entry => entry.end !== null).map(entry => entry.end - entry.start);
    const averageDuration = durations.length ? durations.reduce((sum, value) => sum + value, 0) / durations.length : 120;
    const minDuration = 15;

    for (const entry of actions) {
        if (entry.end === null) {
            entry.end = entry.action.includes('burned out') ? entry.start + minDuration : entry.start + Math.max(averageDuration, minDuration);
        }
    }

    return actions;
}

function createTimeline(minTimestamp, maxTimestamp) {
    const row = document.createElement('div');
    row.classList.add('timeline-header');

    const ticks = 8;
    for (let index = 0; index <= ticks; index += 1) {
        const tickPosition = (index / ticks) * 100;
        const tickTime = Math.round(minTimestamp + ((maxTimestamp - minTimestamp) * index) / ticks);

        const tick = document.createElement('div');
        tick.classList.add('timeline-tick');
        tick.style.left = `${tickPosition}%`;
        tick.textContent = `${tickTime} ms`;
        row.appendChild(tick);
    }

    const line = document.createElement('div');
    line.classList.add('timeline-line');
    row.appendChild(line);

    return row;
}

function renderBars(actions, coder, minTimestamp, totalDuration) {
    const rowBars = [];
    const actionsForCoder = actions.filter(action => action.coder === coder).sort((a, b) => a.start - b.start);

    for (const action of actionsForCoder) {
        const duration = Math.max(action.end - action.start, 10);
        const offset = action.start - minTimestamp;

        const bar = document.createElement('div');
        bar.classList.add('bar');
        bar.style.left = `${(offset / totalDuration) * 100 * zoomFactor}%`;
        bar.style.width = `${(duration / totalDuration) * 100 * zoomFactor}%`;

        if (action.action.includes('has taken a dongle')) {
            bar.classList.add('dongle');
        } else if (action.action.includes('is compiling')) {
            bar.classList.add('compiling');
        } else if (action.action.includes('is debugging')) {
            bar.classList.add('debugging');
        } else if (action.action.includes('is refactoring')) {
            bar.classList.add('refactoring');
        } else if (action.action.includes('burned out')) {
            bar.classList.add('burnout');
        } else {
            bar.classList.add('unknown');
        }

        bar.textContent = action.action;
        bar.title = `Coder ${coder} • ${action.action}\nStart: ${action.start} ms\nEnd: ${action.end} ms`;
        rowBars.push(bar);
    }

    return rowBars;
}

function generateGantt(actions) {
    const container = document.getElementById('gantt-container');
    container.innerHTML = '';

    const coders = [...new Set(actions.map(action => action.coder))].sort((a, b) => a - b);
    if (!coders.length) {
        setMessage('No valid actions found. Paste logs and render again.', 'warning');
        return;
    }

    const minTimestamp = Math.min(...actions.map(action => action.start));
    const maxTimestamp = Math.max(...actions.map(action => action.end));
    const totalDuration = Math.max(maxTimestamp - minTimestamp, 1);

    container.appendChild(createTimeline(minTimestamp, maxTimestamp));

    for (const coder of coders) {
        const row = document.createElement('div');
        row.classList.add('gantt-row');

        const bars = renderBars(actions, coder, minTimestamp, totalDuration);
        bars.forEach(bar => row.appendChild(bar));

        container.appendChild(row);
    }

    setMessage('Chart rendered successfully.', 'success');
}

function loadSampleLogs() {
    document.getElementById('logs-input').value = SAMPLE_LOGS;
    setMessage('Sample logs loaded. Press render to view the chart.', 'info');
}

function clearLogs() {
    document.getElementById('logs-input').value = '';
    setMessage('Log input cleared.', 'info');
    document.getElementById('gantt-container').innerHTML = '';
}

document.getElementById('generate-button').addEventListener('click', () => {
    const logs = document.getElementById('logs-input').value;

    try {
        const actions = parseLogs(logs);
        generateGantt(actions);
    } catch (error) {
        setMessage(error.message, 'danger');
    }
});

document.getElementById('zoom-slider').addEventListener('input', event => {
    zoomFactor = Number(event.target.value);
    updateZoomLevel();

    const logs = document.getElementById('logs-input').value;
    try {
        const actions = parseLogs(logs);
        generateGantt(actions);
    } catch (error) {
        setMessage(error.message, 'danger');
    }
});

document.getElementById('sample-button').addEventListener('click', loadSampleLogs);

document.getElementById('clear-button').addEventListener('click', clearLogs);

window.addEventListener('DOMContentLoaded', () => {
    updateZoomLevel();
    setMessage('Paste logs and press render to visualize Codexion concurrency flow.');
});
