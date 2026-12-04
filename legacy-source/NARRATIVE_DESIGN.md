# Bad Luck Club — Narrative Design

Updated: 2026-11-08 (Asia/Shanghai).

## Decision labels

**Confirmed** means supplied by the user's story/2A brief. **Provisional** means a reversible implementation or writing choice that is not story canon. **Implemented in 2A** identifies the small playable sample; it does not mean the entire story is playable. No full cutscene script is included.

## Confirmed premise and tone

Two lovable, clumsy bird friends want better luck. The story explores friendship, cooperation, resilience and unavoidable uncertainty. The island is whimsical and slightly mysterious; humor comes from circumstances, gentle absurdity and bureaucracy. Neither bird is stupid or unable to learn. Do not imply every misfortune is beneficial, earned or deserved.

## Story timeline and main progression

| Stage | Confirmed events / purpose | Playable scope |
| --- | --- | --- |
| Featherfall childhood | The friends grow up with “The clumsy bird must fly earlier.” | Context only |
| First Flight Festival | Train hard, arrive two hours early; backpack snags a branch, help causes a shared tumble, arrive after the finish | Context only; no cinematic |
| Salesman's offer | A Fate Exchange salesman offers improved luck. They sign without reading the fine print and are transported | Context only |
| Crooked Forest | Learn movement, inspection and cooperation; a damaged transaction receipt may be found | Existing tutorial gate plus optional receipt pickup and core-interaction fixtures |
| Forgotten Town | Explore square, branch, shop, homes and archives. Optional discoveries suggest redistribution of existing luck | Existing hub/interiors; one records-keeper quest and short NPC conversations |
| Echoing Cave | Branching routes, cooperation and future item/ability discoveries | Existing routes and two-seal gate remain; advanced ability/evidence gates deferred |
| Headquarters | Meet polite, bureaucratic, morally ambiguous Manager; Machine transfers luck, sometimes without consent | Short conditional Manager dialogue and existing whitebox endpoint; no final choice/boss |
| Return to Featherfall | All eventual endings return both birds home | Planned, not a new scene in 2A |

The main island traversal must remain possible without the receipt quest. Detailed final-confrontation prerequisites are not approved yet.

## Main characters

Confirmed: two small birds of the same fictional species, childhood friends with distinct personalities, shared basic abilities and a dependable friendship. Character class complexity is not intended.

Provisional names inherited from the prototype: **Pip** (yellow, P1) and **Peb** (blue, P2). Provisional characterization: Pip prepares carefully and tends to make plans; Peb notices feelings and improvises. Either can make mistakes or solve problems. Neither becomes the permanent fool or the only competent friend. These traits and names may change when character references arrive.

## Important locations

- **Featherfall:** origin and eventual homecoming; festival setting. Story context only in this build.
- **Crooked Forest:** shared arrival, tutorial, optional damaged receipt. Grove/lookout remain available for later authored discoveries.
- **Town Square:** orientation and the temporary records keeper; crossroads for optional exploration.
- **Fate Exchange Branch:** institutional face of the Exchange; a short clerk conversation provides context.
- **Trading Shop / homes:** existing exterior landmarks. No commerce, new interiors or residential questlines in 2A.
- **Old Archives:** optional verification of the damaged transaction; existing reading table supplies a conditional interaction.
- **Echoing Cave:** transition into deeper island mysteries, with existing cooperative gate. No complete ability-gated side discoveries yet.
- **Headquarters / Machine chamber:** final institutional destination. Current completion means end of the whitebox, not a narrative resolution.

## NPC concepts

| NPC | Confirmed or provisional | Current role |
| --- | --- | --- |
| Fate Exchange salesman | Confirmed concept; appearance/voice details provisional | Opening context only; not a playable NPC in 2A |
| Manager | Confirmed polite, bureaucratic, morally ambiguous character | Short conditional dialogue; no combat, final offer or ending selection |
| Town records keeper, “Mara” | Provisional name and concept | Receives the verified receipt discovery; one optional quest example |
| Branch clerk | Provisional concept | Brief Exchange context and an archives hint, without a separate quest |
| Archivist / trader / residents | Provisional future concepts | Not full NPC questlines in this milestone |

## Optional discovery: A Damaged Receipt

Confirmed quest shape: **forest receipt → Old Archives → town NPC**. The following small state machine and wording are provisional gameplay details, implemented as the 2A sample:

1. **Not discovered:** no receipt; NPC/table responses explain where to look without granting evidence.
2. **Active:** either bird picks up the shared Damaged Receipt. Inventory describes its damage. Both players share the same quest record.
3. **Active, verified flag:** the archives reading table matches its number to a record. Add one Archive Note; state this discovery once. It suggests a transfer rather than newly created luck.
4. **Completed:** speaking to the town records keeper after verification marks the quest complete when the initiating player finishes the conversation. Keep both documents in inventory so the discovery remains readable.

Talking to the NPC early gives the appropriate hint; visiting the archives without a receipt does not complete any stage. Repeating table/NPC interactions cannot duplicate items, reset progress or repeatedly award a reward. The quest has no money, Misfortune modifier, ability reward, mandatory gate or ending unlock. A pending completion does not commit if the player cancels before the final line.

## Other 2A environment fixtures

A marked breakable crate, simple lever-controlled optional door and a generic collectible validate reusable behaviors using existing whitebox space. These fixtures are provisional test content, not a new main quest or evidence requirement. Neither should block a return portal or the existing main route. Peck is non-combat. The forest receipt remains independently reachable, so missing the peck tutorial cannot prevent the sample quest.

## Confirmed endings and provisional conditions

| Ending | Confirmed outcome | Provisional rule, not executable yet |
| --- | --- | --- |
| Lucky Enough | Accept modest improvement; return home without full understanding | A final accept-offer choice with insufficient discoveries; exact meaning of “insufficient” undecided |
| The Fine Print | Learn the truth but leave the institution unchanged | Sufficient approved evidence plus leave/accept-with-knowledge choice; evidence count undecided |
| A Little Chaos | Successfully challenge the Manager/Machine and stop involuntary transfers | Sufficient evidence, a challenge choice and a successful future final encounter; mechanics undecided |

The receipt discovery provides a future evidence hook only. It does not implement these thresholds. `End of Greybox Prototype` must not claim one of these endings has happened.

## English dialogue guidelines

- All player-facing text remains English. Use short lines with clear speaker names and concrete directions.
- Warm, restrained humor; the birds can notice patterns, learn and disagree respectfully.
- Bureaucracy can be absurd without lengthy exposition. The Manager remains courteous and evasive rather than openly villainous.
- Use “the records suggest” for early clues; do not treat one damaged receipt as proof of the entire ending system.
- Clearly distinguish inspect text, a conversation and a quest update. Avoid development jargon inside story dialogue.
- A short conversation pauses both birds. Only its initiating player advances it with their own keyboard interaction key or controller A; that player can leave with Q/Slash or controller X/B. The other player cannot race or cancel the text. Mouse-only progression is disabled because it has no player identity.
- Opening input must not skip the first line. Pause/controls/inventory overlays must preserve the conversation and return control safely.

## Remaining narrative decisions

Visual references, final names/species/personality details, full demo pacing, optional discovery count, Flutter rule, Misfortune events, Fate Cards, final evidence thresholds and confrontation design remain for later review. No new opening, complete cutscene script, boss, ending gameplay or final artwork is authorized by this document.
