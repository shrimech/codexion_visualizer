# Codexion Coder Logs Visualizer

A professional static web application for analyzing and visualizing Codexion concurrency simulator logs. This tool transforms raw coder activity logs into an interactive Gantt chart, enabling students and developers to inspect resource contention, scheduler decisions, and concurrent execution behavior.

## Purpose

Understanding concurrency is challenging without proper visualization. This visualizer helps you:
- **Analyze dongle acquisition patterns** to identify contention and serialization points
- **Track coder lifecycle events** from compilation through debugging and refactoring
- **Identify burnout conditions** and scheduler behavior issues
- **Debug concurrent execution** by inspecting the exact timeline of operations

## Features

- **Interactive Gantt Chart**: Color-coded timeline showing each coder's concurrent activities
- **Action Legend**: Visual indicators for dongle acquisition, compiling, debugging, refactoring, and burnout states
- **Zoom Control**: Dynamically adjust the time scale for detailed inspection or bird's-eye view
- **Responsive Design**: Works on desktop and tablet browsers for collaborative review
- **Real-time Rendering**: Instant visualization as you paste logs and adjust parameters
- **Sticky Coder Labels** (when enabled): Persistent coder identification during horizontal scrolling

## Quick Start

1. **Open the visualizer** in your browser
2. **Paste Codexion logs** into the input panel (left sidebar)
3. **Click "Render chart"** to generate the timeline visualization
4. **Adjust zoom** using the slider to inspect details or see the full picture
5. **Reference the legend** to understand action types and their colors

### Sample Workflow

- Load sample logs with the "Load sample logs" button to see an example timeline
- Clear and replace logs at any time with the "Clear" button
- Use the zoom slider to scale the timeline from 0.5x (zoomed out) to 5x (zoomed in)

## Log Format

Codexion logs must follow this format, one event per line:

```
<timestamp> <coder_number> <action>
```

Where:
- `<timestamp>` is a non-negative integer (milliseconds or arbitrary time units)
- `<coder_number>` is a positive integer identifier (1, 2, 3, ...)
- `<action>` is a descriptive action phrase

### Supported Actions

- `has taken a dongle` – Coder acquired a resource lock
- `is compiling` – Coder is in compilation phase
- `is debugging` – Coder is debugging code
- `is refactoring` – Coder is refactoring code
- `burned out` – Coder reached a burnout/failure state

### Example Log

```
0 1 has taken a dongle
0 2 has taken a dongle
1 1 is compiling
101 1 is debugging
201 1 is refactoring
200 2 is compiling
301 2 is debugging
401 2 is refactoring
500 3 has taken a dongle
600 3 is compiling
801 3 is debugging
1001 3 burned out
```

## Tips for Best Results

- **Export directly from Codexion**: Copy the simulator's standard log output for maximum accuracy
- **Verify log order**: Timestamps must be in ascending order; the visualizer will warn you of violations
- **Use zoom strategically**: Zoom out to see overall patterns, zoom in to inspect specific intervals
- **Review with peers**: Share rendered charts for code review and project defense discussions

## Understanding the Display

The chart renders with:
- **Horizontal axis**: Timeline in the chosen time units (typically milliseconds)
- **Vertical rows**: One row per unique coder number
- **Colored bars**: Each action displayed as a bar spanning from start to end time
- **Bar overlap**: Indicates concurrent execution (multiple coders active simultaneously)

## Troubleshooting

- **"Malformed log" error**: Check that each line follows the format `<timestamp> <coder> <action>`
- **"Timestamps must be in ascending order"**: Ensure log events are sorted chronologically
- **Missing bars**: Verify that coder numbers are positive integers and actions are recognized
- **Chart too zoomed in/out**: Adjust the zoom slider to find a readable scale
