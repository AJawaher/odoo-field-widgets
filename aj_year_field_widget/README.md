# Year Field Widget

Adds a `year` widget for **Integer**, **Date** and **Char** fields. At rest the
field displays only the currently selected year. Clicking the field opens a
popover with a paginated year **grid**: years are laid out side by side in a
4-column grid, the selected year is highlighted, and previous / next arrows
flip through batches of years.

**Table of contents**

- [Overview](#overview)
- [Supported Field Types](#supported-field-types)
- [Options](#options)
- [Usage](#usage)
- [Maintainer](#maintainer)

## Overview

Many payroll, HR and asset records carry a "year" value (tax year, hire year,
manufacture year, academic year). A full date picker is overkill and a raw
integer input invites typos. This module ships a single `year` widget that
plugs into any of the three common field types and renders a grid of clickable
years with prev/next pagination — similar to the "year view" of a calendar.

## Supported Field Types

The widget branches on the underlying field type:

- `fields.Integer` — stores the year as an int (e.g. `2026`).
- `fields.Date` — reads the year from the stored date and writes back
  January 1st of the selected year.
- `fields.Char` — stores the year as a string (e.g. `"2026"`).

## Options

| Option      | Type | Default             | Description                                        |
| ----------- | ---- | ------------------- | -------------------------------------------------- |
| `min_year`  | int  | `1900`              | Lowest year reachable in the picker.               |
| `max_year`  | int  | `current_year + 10` | Highest year reachable.                            |
| `page_size` | int  | `12`                | Number of years per page (grid is 4 columns wide). |

The initial page is centered on the currently stored year, or on the current
year when the field is empty.

## Usage

```xml
<!-- Integer field, default range 1900 -> current_year + 10 -->
<field name="l10n_tn_year" widget="year"/>

<!-- Date field, only show years from 1980 -->
<field name="hire_date" widget="year" options="{'min_year': 1980}"/>

<!-- Char field, restricted range and 16 years per page -->
<field name="academic_year" widget="year"
       options="{'min_year': 2000, 'max_year': 2030, 'page_size': 16}"/>
```

## Maintainer

This module is maintained by Jawaher Amara ([github.com/AJawaher](https://github.com/AJawaher)).
