# PowerGlide design doc

Status: concept. Decisions below were made 2026-12-02.

## Decisions
- Engine: Godot 4, GDScript. (C# projects cannot export to web in Godot 4, so GDScript.)
- Camera: chase camera behind the car, Mario Kart style.
- Structure: several themed tracks in different places, like Mario Kart cups. Track 1 is a city.
- Opponents: CPU racers run alongside the player.
- Look: PS2 era graphics.
- Targets: web build embedded on the site, plus desktop.

## Pillars
1. Drifting is the fun. If the slide does not feel good, nothing else matters.
2. Arcade, not simulation.
3. Readable and cheap to render at PS2 fidelity.

## Systems

### 1. Input abstraction (build first)
One struct: steer, throttle, brake, drift. The player, the CPU racers and ghost replays all produce it, and the car only ever reads it.

### 2. Car controller
- CharacterBody3D with custom velocity handling. Heading and velocity are separate, and the gap is the slip angle.
- Drift state machine: Normal, Hop, Drifting (charge tiers), Boost, back to Normal.
- Fixed timestep. Tunables (grip, drift angle, charge times, boost) live in one Resource file so tuning never needs code changes.

### 3. Track format
Every track is a scene plus a TrackData resource:
- centerline Path3D (closed loop) and road width
- racing line (CPU target path), optional per-section speed hints
- start grid positions, lap count
- wall collision, props, theme (fog, sky, music)
Checkpoints and lap detection come from progress along the centerline, not from placed trigger boxes.

### 4. Race manager
Each car's progress is its distance along the centerline. That one number drives lap counting, race position, CPU rubber banding and respawn-on-wall-stuck.

### 5. CPU racers
- Same car controller and same input struct as the player, so they really drift.
- Steering: aim at a look-ahead point on the racing line. Throttle and drift: from upcoming curvature.
- Variety: per-racer lateral offset from the line, skill values (reaction, drift timing, top speed).
- Rubber banding: small speed scale based on progress gap to the player, tuned per difficulty.
- Car-vs-car: soft push-apart (circle or capsule separation), not rigid body physics.
- Start with 3 CPU racers, then raise the count.

### 6. Camera
Spring-arm chase cam. Yaw lags behind the car and swings out during a drift. FOV kick on boost.

### 7. PS2 look
- Render to a low-res SubViewport (about 640x480) and scale up with nearest filtering.
- Low poly (cars about 2-4k triangles), 128-256px textures, point filtering.
- Fog, blob shadows, vertex lighting. Optional vertex snap and affine texture wobble shaders.

### 8. Audio and UI
Engine pitch from speed, tire squeal from slip angle, boost sting, per-track music. Menus: title, track select, race HUD (position, lap, speed, drift charge), results.

### 9. Web notes
- Use the single-threaded web export. GitHub Pages cannot set the headers the threaded export needs.
- Keyboard and gamepad first. Touch controls later.
- Hosted at /powerglide/ like Monkey Island.

## Track 1: city
- Streets are a grid, but corners must be rounded or chamfered. A hard 90 degree corner is bad for drifting and for CPU steering.
- Buildings are simple box kits with a few textures. Keep roads flat for now.
- Later tracks (themes TBD) reuse everything above, only the scene and TrackData change.

## Phases
1. Feel prototype: box car on a flat plane, input struct, drift state machine, chase cam, debug HUD (slip angle, drift charge).
2. Track and race loop: Path3D centerline, progress tracking, laps, countdown, finish.
3. CPU racers: follow the racing line with the same controller, rubber banding, soft collisions.
4. Vertical slice: city track 1, PS2 look, placeholder car model, sound.
5. Content: real car models, tracks 2-3, menus, ghosts, web build on the site.

## Open questions
- Themes for tracks 2 and 3.
- Items or power-ups like Mario Kart, or pure racing and drifting?
- Racers per race (4, 8?) and laps per race.
- Controls: keyboard layout and gamepad mapping.
