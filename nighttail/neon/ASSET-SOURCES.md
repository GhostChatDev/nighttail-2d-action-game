# Neon M1 asset sources

| Asset | Source | Used in game | Rights / status |
| --- | --- | --- | --- |
| Fighter, guard, drone | Original rectangle/pose drawing code in `render.js` | Yes | Code-authored placeholder, not extracted reference art |
| Skyline, roof, fences, vents and ledges | Original drawing code in `render.js`, collision layout in `rules.js` | Yes | Code-authored placeholder |
| Dust and dash trails | Original pooled effects in `play.js` | Yes | Placeholder |
| Sounds | Web Audio oscillators in `play.js` | Yes, after interaction unless muted | Synthesized placeholder tones, no recordings or music |
| R01–R19 descriptions | `../docs/references/nighttail-visual-bible` | Palette and design guidance only | Descriptions are not source sprite files |
| Attached Project-files screenshot | Session attachment showing six thumbnails | No | Not an original sprite sheet; no rights or alpha inference |
| Existing painted castle assets | Existing separate campaign | No reuse by this room | Unchanged; this document makes no new licensing claim |

No third-party asset download, generated image or generated clip was added.
No original R01–R19 sheet was sliced, edited, embedded or checked for transparency
in this update. Thumbnail visibility does not establish access to originals.
The final reference-art integration remains pending original-file access and
permission confirmation. Keep reference art separate from approved shipping art.

## Save isolation

The neon room uses only `nighttail.neon.checkpoint.v1` (values `0` or `1`).
It does not migrate, clear or write the root or castle campaign's saved progress.
`Start` and `Restart room` reset only this room's checkpoint. After the guard is
defeated, the drone checkpoint is saved; reloading offers Continue.
Browser storage can be unavailable; in that case play remains in memory.
