# BLC_04B registration art

The source checkpoint is rollback/blc04b at 28821f1. The previous ground image included the large trees. Its active renderer loaded the ground and eight fixture/contact textures. Neither the original oak nor thicket texture was requested.

The current map points to the ground, grounded trees, background woodland clusters, foreground rock/plant clusters and separate interactive fixture images. The image loader assigns 04b- + filename. The terrain has a painted side extension for the wide introductory camera. The bounds extension applies to the tutorial camera only; the navigation and collision coordinates stay in the original 1120px world. The camera fits the gate crown and the southern bird with a margin.

| Live texture | Source |
|---|---|
| 04b-clearing.webp | /levels/04b/clearing.webp |
| 04b-west-oak.webp | /levels/04b/west-oak.webp |
| 04b-east-oak.webp | /levels/04b/east-oak.webp |
| 04b-woodland.webp | /levels/04b/woodland.webp |
| 04b-understory.webp | /levels/04b/understory.webp |
| 04b-arch.webp | /levels/04b/arch.webp (includes lanterns) |
| 04b-left.webp, 04b-right.webp | /levels/04b/left.webp, /levels/04b/right.webp |
| 04b-booth.webp, 04b-sign.webp | /levels/04b/booth.webp, /levels/04b/sign.webp |
| 04b-lever.webp, 04b-fence.webp | /levels/04b/lever.webp, /levels/04b/fence.webp |
| 04b-contact.webp | /levels/r2/contact.webp (reused) |

The comparison frames use the same 1920×1080 viewport, camera centre and zoom while both birds approach the levers. The entry frame shows the actual gameplay camera after the introductory lines. The two birds retain their existing walk cycles, inputs and body sizes. Background crowns share a reusable cluster silhouette, and the lanterns are painted into the arch.
