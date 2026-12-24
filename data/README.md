# Starfield Game Settings: data files

This folder holds the data behind [Starfield Game Settings](https://taosecurity.github.io/starfield-game-settings/) as plain files that scripts and AI tools can read.

The page lists the game settings and INI settings that Starfield has, and the settings that only the Creation Kit has. The values come from our own reading of the game program, the Creation Kit and the official plugins.

The data was read from Starfield game version 1.16.244.0.

## Files

- `game-settings.json` and `game-settings.csv` hold every game setting on the page (6,834 rows).
- `ini-settings.json` and `ini-settings.csv` hold every INI setting on the page (4,923 rows).
- `creation-kit-settings.json` and `creation-kit-settings.csv` hold the settings only the Creation Kit has (3,781 rows).

Each JSON file is one object with the keys `game_version`, `generated` (the date the files were made), `source` (the page address), `fields` (a one-sentence description of every field) and `rows` (the list of records). Each CSV file holds the same rows in UTF-8 with a header row.

Yes-or-no fields appear as `true` or `false` in the JSON files and as the text `true` or `false` in the CSV files. A value that does not apply appears as an empty string (or an empty list) in the JSON files and as an empty cell in the CSV files.

Some text cells start with a plus sign, a minus sign, an equals sign or an at sign. Spreadsheet programs may read such cells as formulas, so import the CSV files with every column set to text, or use the JSON files instead. The data itself is not altered.

## Every game setting on the page

Game settings are the values that scripts and the console read with getgs. Most are built into the game. Some also have a record in Starfield.esm, and a few exist only as a record in Starfield.esm or in an official DLC plugin.

| Field | Meaning |
| --- | --- |
| `name` | The setting's name. The first letter shows the type, for example f for float or b for bool. |
| `category` | The group the game files put the setting in, such as DataMenu. It is empty for settings in the main group. |
| `type` | The value type: float, int, uint, bool, text or color. |
| `origin` | Where the setting comes from: built into the game, only a record in Starfield.esm, or only a record in an official DLC plugin. |
| `default` | The default value built into the program. A color is four numbers (red, green, blue, alpha) separated by commas. It is empty for settings that exist only as a plugin record. |
| `esm_value` | The value in the Starfield.esm record, when the setting has one. Text values are shown as the game shows them, and an empty text is two quotation marks. |
| `esm_formid` | The FormID of the Starfield.esm record as a hex string. It is empty when the setting has no record there. |
| `changes_default` | True when the Starfield.esm record holds a different value than the built-in default. |
| `dlc_value` | For settings that exist only in a DLC plugin, the value in that plugin's record. |
| `dlc_plugin` | For settings that exist only in a DLC plugin, the plugin file that defines the setting. |
| `console_command` | The console command that prints the setting's current value. |

## Every INI setting on the page

INI settings are the values that the game reads from its INI files, such as StarfieldCustom.ini. The console command getini prints one.

| Field | Meaning |
| --- | --- |
| `name` | The setting's name. The first letter shows the type, for example f for float or b for bool. |
| `section` | The INI section the setting belongs to, such as Menu. |
| `type` | The value type: float, int, uint, bool, text or color. |
| `default` | The default value built into the program. A color is four numbers (red, green, blue, alpha) separated by commas. |
| `console_command` | The console command that prints the setting's current value. |

## The settings only the Creation Kit has

These settings belong to the Creation Kit and not to the game.

| Field | Meaning |
| --- | --- |
| `name` | The setting's name. The first letter shows the type, for example f for float or b for bool. |
| `section` | The INI section the setting belongs to. It is empty for the one game setting. |
| `kind` | Either game setting or INI setting. |
| `type` | The value type: float, int, uint, bool, text or color. |
| `default` | The default value built into the program. A color is four numbers (red, green, blue, alpha) separated by commas. The text (text from CreationKitTooltips.ini) means that the Creation Kit loads the real text from its tooltip file when it starts. |

## Notes

Changes that a DLC plugin makes to a setting that already exists are not included.

The files hold only our own extraction. They do not include any data from other people's settings lists.

## License

The page code is under the MIT License; the full text is in the LICENSE file at https://github.com/taosecurity/starfield-game-settings/blob/main/LICENSE. Starfield and its names, text and data belong to their owners.
