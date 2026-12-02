{
    "name": "Time Field Widget",
    "version": "19.0.2.0.0",
    "summary": "Analog clock-face time picker widget for Char and Float fields.",
    "description": """
Adds a ``time`` widget that opens an analog clock-face popover on click:
first an hours clock (12-hour outer ring, 24-hour inner ring), then a
minutes clock. Works on Char (``HH:MM[:SS]``) or Float (``float_time``
convention, e.g. ``14.5 == 14:30``) fields.

Options:

* ``show_seconds`` — display and preserve seconds in the stored value.

Examples:

    <field name="opening_hour" widget="time" options="{'minutes_rounding': 15}"/>
    <field name="duration" widget="time"/>
    <field name="start_time" widget="time" options="{'show_seconds': True}"/>
""",
    "author": "Jawaher Amara",
    "category": "Tools",
    "license": "LGPL-3",
    "depends": ["web"],
    "assets": {
        "web.assets_backend": [
            "time_field_widget/static/src/**/*",
        ],
    },
    "installable": True,
    "application": False,
}
