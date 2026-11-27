# Woodland composition

Open `forest.tmj` in Tiled; keep sibling `../moss/forest.tsj` and its images. Named forest regions author background foliage and paired tree groups, replacing procedural fill and border trees in the existing woodland. Moss's local exterior remains authored separately in `../moss/exterior.tmj`.

Ground-anchor object coordinates are world pixels, bottom-center; width/height change only visual size. Background foliage uses background/tint properties and stays behind actors. Tree roots are validated against the existing blocked terrain, so these render-only images do not create invisible walkable obstacles. No collisions or connections are changed. Do not move roots onto walkable terrain without separately authoring collision.

Ground clearings and trail floor shapes are rendered continuously from the existing navigation definitions in Chapter2A.js, rather than as square tile blocks. These definitions remain the source of physics. Trails and building anchors have not moved. Foreground rendering is sorted by ground y, not by texture top-left; canopies fade behind players. Flat 2.5D orthographic composition is intentional, with visible top and side planes in building art, not a vanishing-point 3D camera.
