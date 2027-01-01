# Time Field Widget

Adds a `time` widget for **Char** and **Float** fields. At rest the field shows
the selected time inline (e.g. `14:30`). Clicking the field opens an
**analog clock picker** in a popover:

1. **Hours mode** — a 24-hour clock face with two rings (`1–12` outer,
   `00`, `13–23` inner) appears. Click an hour.
2. **Minutes mode** — the clock face swaps to a 60-minute layout. Click a
   minute, the popover closes and writes the value back.

The header shows the live `HH:MM` value; the active part (`HH` or `MM`) is
highlighted, and clicking either part jumps back to the matching mode.

**Table of contents**

- [Overview](#overview)
- [Supported Field Types](#supported-field-types)
- [Options](#options)
- [Usage](#usage)
- [Maintainer](#maintainer)

## Overview

HR and operations records frequently carry a "time of day" value (shift
start, opening hour, break duration). Stock Odoo's time picker is a flat
`HH:MM` dropdown. This widget swaps it for a Material-style analog clock so
that selection is more deliberate and the input visually stands out as a
time field on a busy form.

## Supported Field Types

The widget branches on the underlying field type:

- `fields.Char` — stores the time as a string (`"HH:MM"`, or `"HH:MM:SS"`
  when `show_seconds` is enabled).
- `fields.Float` — stores the time using Odoo's `float_time` convention
  (e.g. `14.5` for `14:30`). Same convention as the standard `float_time`
  widget, so the field can be swapped without a migration.

## Options

| Option         | Type | Default | Description                                                                                |
| -------------- | ---- | ------- | ------------------------------------------------------------------------------------------ |
| `show_seconds` | bool | `false` | Display seconds in the inline value and store them. Seconds are preserved from the existing value (the clock face itself only edits hours and minutes). |

## Usage

```xml
<!-- Char field "HH:MM" -->
<field name="opening_hour" widget="time"/>

<!-- Float field using float_time convention -->
<field name="duration" widget="time"/>

<!-- Char field with seconds preserved -->
<field name="start_time" widget="time" options="{'show_seconds': True}"/>
```

## Maintainer

This module is maintained by Jawaher Amara ([github.com/AJawaher](https://github.com/AJawaher)).
