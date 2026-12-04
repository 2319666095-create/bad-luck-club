# INT.02B — cinematic delivery and presentation

Status: local playback and E-hold entry verified; updated deployment QA pending.

Source: restored existing Sites source 948d14242320e04dc000f8b6b963f348e4ff7eaa (integration build provenance 61956aa). This is an isolated Sites repository, not Abigail's GitHub branch. Work branch integration/demo-production.

## Diagnosis
The existing ONLINE opening successfully played in this audit, reporting duration 62.666667, readyState 4 and advancing currentTime. Therefore the user's earlier failure was not reproduced as a permanent missing file or codec failure. One actual media part returned HTTP 200 application/octet-stream. Old implementation downloads all four parts (66,714,390 bytes) before assigning a Blob URL, has a fatal 60-second download timeout, no retry, and unconditionally enables native controls. Slow delivery/timeout is a supported failure mechanism, but the exact historical network error cannot be proven from this session. It must not be reported as a confirmed codec or 404 fault.

## Fix
Direct progressive H.264/yuv420p 1920x1080 MP4 with AAC copied unchanged, fast-start metadata, 21,165,372 bytes, duration 62.666667. Original four master chunks remain unchanged and reconstruct SHA256 5f3da76665bf37352b9d175d611fa9db62bfca49291a3b2648fcd984e4da42a8. Web delivery uses CRF22, 2600k maxrate, 5200k buffer, fast preset. No artwork, timing or audio redesign.

1.2-second restrained dark irregular reveal; fading menu music; full-viewport contain presentation; inline playback, no native controls/PiP/custom fullscreen. E or Enter or either standard gamepad B uses wall-clock 1.5-second hold. Release cancels, repeated keys do not accelerate, focus loss/disconnection resets, confirmation carryover cannot skip. Escape does not skip. Error-only Retry/Continue panel with console diagnostics and 45-second stall watchdog. Both completion paths use existing host.enter and guarded single finish with fade. No gameplay source changed.

## Tests
Existing Node suite 11/11; hold-skip unit suite 3/3. Local real browser playback duration and advancing time verified, controls=false. E short press retained film; E 1.7-second hold entered actual game with original Pip/Peb HUD and arrival dialogue. No app errors observed (browser-extension telemetry errors excluded).

Pending: updated online runtime, natural completion, Enter hold, real controller hardware, repeated transitions/save restoration, screenshots and recording. No claim of audio listening verification; original AAC copied without modification. No physical-controller test.
