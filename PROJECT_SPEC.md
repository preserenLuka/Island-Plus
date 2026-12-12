# Island Plus project specification

This document preserves the complete initial user specification below, preceded by the later architecture decisions and desktop feedback. It describes the target product, not a claim that the features are implemented. See ROADMAP.md for status and HANDOVER.md for the next implementation steps.

## Later requirements and decisions (December 2026)

- Island Plus is one modular monorepo. The core/host owns the satellite system, shared settings, positioning, safe overlays and versioned API. First-party plugins live in separate directories under plugins/; each has its own manifest, configuration, source, tests, documentation and build entry point. Install, configure, enable, disable, build and distribute each independently wherever the upstream host permits it. Use temporary feature branches, not permanent branches per plugin; merge reviewed changes into main.
- The unified plugin manager should cover Performance, Server Monitor, Download Tracker, Peripheral Battery, Epic Account Switcher, Medal Integration, Tasks Integration and Codex Tracker. Each must have independent controls and real functionality before being described as complete. Additional integrations may follow. Bluetooth Battery is currently a separate native provider for compatible audio devices.
- Voxora and YouTube Music Autoplay remain separate external projects; preserve stock third-party compatibility. The earlier conceptual separate-repository option for first-party plugins is superseded by this monorepo choice; external providers can still be developed independently.
- Verified upstream is React/TypeScript, Tauri 2/Rust, Bun/Vite. Stock SDK cannot implement all required placement/lifecycle behavior. Current approach is a pinned source adapter applied to an upstream checkout with its history intact. Prefer minimal compatible changes and a maintainable upstream integration path.
- User desktop test: four simulated bubbles appeared simultaneously; music, separate details, disabling a plugin and size changes worked. Free positioning could be dragged but originally jumped away from the top and could not reach the exact top edge. Required behavior: enabling it preserves the original on-screen position; dragging can reach the exact top edge; original idle style should not turn into an inaccessible sliver when moved off-edge. Retest the implemented correction on Windows.
- Real data is essential. The user observed mouse 77%, headphones 51%, and server online while simulations showed unrelated values. Never present SIM as telemetry. Determine actual supported device data sources before promising peripheral compatibility. Do not invent a tray application's identity or API.
- Work autonomously on reasonable implementation decisions, continue through major blocks without repeated minor approvals, and give very short milestone reports only for major work, blockers or user testing. Do not claim background work or completed tests that were not run.

## Original specification (complete supplied text)

# Island Plus – Advanced Island for Windows Extension

## 1. Project overview

Build Island Plus, an advanced, open-source extension for Island for Windows by HeyyCzer.

Official upstream repository:
https://github.com/HeyyCzer/windows-dynamic-island

Project name: Island Plus
Repository: Island-Plus
Target platform: Windows 11

The objective is to extend the existing Island experience with simultaneous activities, satellite bubbles, advanced customization, free positioning, application-specific profiles, and gaming overlay support.

Island Plus should preserve the original application's functionality, visual identity, animations, and existing integrations while introducing additional capabilities.

This is not intended to be a completely separate Dynamic Island application unless technical limitations make that necessary.

## 2. Research and technical feasibility

Before implementation, thoroughly inspect the official Island for Windows repository.

Investigate:

- Application architecture.
- React and TypeScript frontend.
- Rust and Tauri backend.
- Existing plugin SDK.
- Plugin permissions and sandbox limitations.
- Local HTTP API.
- Activity management.
- Media session management.
- Window positioning and resizing.
- Fullscreen application detection.
- Click-through behavior.
- Existing appearance settings.
- Animation system.
- Multi-monitor support.
- Configuration persistence.
- Licensing and distribution requirements.
- Compatibility with the Microsoft Store version.

Determine which implementation approach is appropriate:

1. A standard third-party plugin.
2. An external companion application communicating with Island.
3. An extension to the existing plugin SDK.
4. An upstream-compatible modification or maintained fork.

Prefer the least invasive approach that can reliably implement the required functionality.

Do not invent SDK methods or undocumented capabilities.

Do not bypass paid appearance features, licensing, or Microsoft Store purchase verification.

Document architectural decisions and their trade-offs before implementing major changes.

## 3. Primary Island

The original Island must remain the primary visual component.

Preserve its existing behavior, including:

- Music playback.
- Video playback.
- Media controls.
- Existing idle state.
- Notifications.
- Existing modules.
- Existing expanded views.
- Existing animations.
- Existing themes.

The primary Island should not be permanently dedicated to music.

When music is not playing, it should continue displaying whatever the original Island would normally display, including its default idle state.

Satellite bubbles must work independently of the primary Island's current content.

Do not remove or unnecessarily replace existing functionality.

## 4. Satellite Bubbles

This is the most important feature of Island Plus.

Introduce independent, dynamically appearing activity bubbles positioned beside the primary Island.

Example:

```text
[ Primary Island ]  [ Server ! ]  [ Download 68% ]  [ Battery 12% ]  [ FPS 184 ]
```

Each bubble represents a separate activity, notification, warning, or ongoing process.

Multiple bubbles must be visible simultaneously.

### Core requirements

- Bubbles appear only when relevant.
- Multiple independent activities can coexist.
- New bubbles must not replace the primary Island.
- The primary Island must remain anchored in place when bubbles appear or disappear.
- Bubbles must not unnecessarily occupy desktop space.
- Each bubble supports independent content, styling, priority, and lifecycle.
- Bubbles can expand into a detailed view.
- Bubbles can support actions, dismissal, and snoozing.
- Appearance and disappearance should use smooth animations.
- Bubble sizes must adapt to their content.
- Bubbles must remain within the monitor boundaries.

### Bubble positioning

Support:

- Right-side bubbles.
- Left-side bubbles.
- Bubbles on both sides.
- Automatic direction based on available screen space.
- Configurable spacing.
- Maximum visible bubble count.
- Overflow indicator for additional activities.
- Priority-based ordering.
- Optional vertical stacking for restricted space.

When the Island is near the right screen edge, bubbles should automatically appear on the left if configured to do so.

The primary Island must not move simply because a new bubble appears.

### Example activities

Server monitoring:
- Appears when a monitored service becomes unavailable.
- Displays an icon and the number of affected services.
- Expands to show the affected services.
- Disappears when the problem is resolved.

Game downloads:
- Appears when a download or update begins.
- Displays progress percentage.
- Expanded view shows download speed, game name, and remaining time.
- Disappears after completion.

Peripheral battery:
- Appears when a device falls below a configurable battery threshold.
- Displays device icon and battery percentage.
- Supports separate thresholds for each device.
- Disappears when charged or disconnected.

Performance:
- Displays FPS, frametime, or performance warnings.
- Can appear only when performance falls below configured thresholds.

Voxora:
- Displays listening, processing, execution, success, and error states from an external voice assistant.

Recording:
- Displays recording status and elapsed time.

These are example integrations. Do not implement all of them during the first milestone.

## 5. Satellite Activity Manager

Implement a centralized activity management system.

Every activity should have a well-defined lifecycle and a stable unique identifier.

Design an activity model supporting properties such as:

- Activity ID.
- Source plugin.
- Category.
- Title.
- Subtitle.
- Icon.
- Color.
- Severity.
- Priority.
- Progress.
- Compact content.
- Expanded content.
- Creation timestamp.
- Last update timestamp.
- Expiration time.
- Persistent state.
- Visibility conditions.
- Available actions.

Support operations conceptually equivalent to:

- Create activity.
- Update activity.
- Remove activity.
- Complete activity.
- Dismiss activity.
- Snooze activity.
- Query active activities.

Adapt the actual interface to the verified application architecture.

Repeated updates to the same activity must update its existing bubble instead of creating duplicates.

Support activity expiration, stale provider detection, rate limiting, and reasonable update frequency limits.

## 6. Plugin and external application integration

Island Plus should become a reusable foundation for future plugins.

Provide a documented, versioned interface that allows third-party plugins and external applications to register satellite activities.

Future integrations include:

- Island-Performance
- Island-Server-Monitor
- Island-Download-Tracker
- Island-Peripheral-Battery
- Voxora
- Tasks integration
- Medal integration
- Codex activity tracker
- GitHub monitoring
- Discord integration
- Epic Games account switching

Design the interface so these integrations can be developed in separate repositories.

Where appropriate, support both:

- Native Island plugins.
- External applications communicating through a local API.

Use declarative activity data and validated actions instead of allowing arbitrary JavaScript or HTML execution from external providers.

The local API should:

- Bind only to localhost by default.
- Authenticate integrations where necessary.
- Validate incoming data.
- Enforce payload size and update rate limits.
- Prevent unauthorized remote access.
- Provide useful error responses.
- Allow providers to disconnect cleanly.

Include example clients and example activity providers.

## 7. Advanced appearance customization

Extend the existing appearance system without removing existing themes or interfering with paid functionality.

Support configurable:

### Dimensions

- Primary Island width.
- Primary Island height.
- Expanded width and height.
- Independent idle, active, and expanded sizes.
- Minimum and maximum dimensions.
- Global scale.
- Bubble scale.
- Icon size.
- Font size.
- Internal padding.
- Gap between elements.
- Gap between bubbles.

### Visual appearance

- Background color.
- Opacity.
- Corner radius.
- Border color and thickness.
- Shadows.
- Blur where supported.
- Accent color.
- Bubble-specific colors.
- Floating pill shape.
- Notch shape.
- Compact layouts.

### Animations

- Animation speed.
- Expansion duration.
- Collapse duration.
- Bubble entrance and exit animations.
- Reduced-motion mode.
- Animation easing.
- Optional spring animations.

Provide a live preview and a reset-to-default option.

Support importing and exporting configuration presets using a validated, versioned format.

## 8. Drag-and-drop Position Editor

Implement a visual position editing mode.

The user must be able to move the actual Island directly on their desktop instead of relying exclusively on sliders or manually entering coordinates.

### Workflow

1. Open Island Plus settings.
2. Enable Edit Position mode.
3. Display the Island and optional example satellite bubbles.
4. Allow the user to click and drag the Island anywhere on the screen.
5. Provide visual alignment guides.
6. Save the position or cancel the changes.
7. Lock the Island in its new position.

### Requirements

- Free positioning on the actual desktop.
- Dragging between monitors.
- Snap to screen edges.
- Snap to screen center.
- Configurable snapping.
- Visual alignment guides.
- Preview of maximum satellite bubble footprint.
- Reset position.
- Cancel and restore previous position.
- Optional manual coordinate entry.
- DPI-aware positioning.
- Support different resolutions and monitor scaling.
- Automatically recover if a monitor is disconnected.
- Prevent accidentally positioning the Island outside accessible screen space.

Store positions in a way that remains reliable when display resolution or DPI scaling changes.

The primary Island acts as the anchor point for satellite bubbles.

### Edit Mode controls

- Settings button to activate Edit Mode.
- Configurable global hotkey.
- Escape to cancel.
- Enter or Save to confirm.
- Temporary disabling of click-through while editing.
- Clearly visible editing state.
- No accidental dragging during normal use.

## 9. Gaming overlay

The user should be able to keep Island visible while playing games.

For example, Rocket League has its scoreboard and timer at the top center of the screen. The user must be able to position Island elsewhere so it does not obstruct these elements.

### Core requirements

- Optional always-on-top behavior.
- Optional visibility during gaming.
- Support borderless fullscreen and windowed games.
- Click-through mode.
- No keyboard or controller input interception.
- No unwanted focus stealing.
- No interference with mouse movement or mouse clicks.
- No unwanted taskbar activation.
- No accidental hover expansion while gaming.
- Configurable opacity.
- Configurable scale.
- Reduced-motion mode.
- Option to display only important satellite bubbles.

Do not use DLL injection, game memory modification, graphics API hooking, or anti-cheat bypass techniques.

Use legitimate external Windows overlay mechanisms.

Exclusive fullscreen support must be treated as a compatibility limitation, not a guaranteed feature.

Respect anti-cheat restrictions. Provide a safe fallback that hides the overlay when compatibility cannot be ensured.

## 10. Application-specific profiles

Create a profile system that changes Island settings based on the currently active application.

Example profiles:

- Desktop
- Rocket League
- Valorant
- Counter-Strike
- Productivity
- Media
- Custom

Each profile should support:

- Enabled or disabled.
- Application matching rules.
- Target monitor.
- Island position.
- Global scale.
- Opacity.
- Always-on-top behavior.
- Click-through.
- Hover expansion.
- Animation settings.
- Enabled satellite providers.
- Minimum notification severity.
- Maximum visible bubbles.
- Music and video visibility.
- Automatic fullscreen behavior.

Example Rocket League profile:

- Move Island away from the scoreboard.
- Keep the primary media Island visible.
- Enable click-through.
- Disable hover expansion.
- Reduce animation intensity.
- Display game download progress.
- Display low battery warnings.
- Display performance warnings only when thresholds are exceeded.

Support automatic profile switching when applications gain or lose focus.

Use debounce logic to prevent rapidly switching profiles when focus changes temporarily.

Restore the default desktop profile when leaving the game.

## 11. Bubble visibility rules

Provide a configurable rule system for every activity provider.

Visibility modes:

- Always when active.
- Only when a threshold is exceeded.
- Only for warnings and critical events.
- Only during gaming.
- Only outside gaming.
- Only for selected applications.
- Never.
- Custom conditions where supported.

Additional settings:

- Priority.
- Display duration.
- Minimum display duration.
- Recovery delay.
- Notification cooldown.
- Dismiss behavior.
- Snooze duration.
- Grouping.
- Maximum number of activities from the same provider.

Prevent bubbles from repeatedly appearing and disappearing when values fluctuate around a threshold.

Use hysteresis, cooldowns, and minimum display durations where appropriate.

## 12. Future FPS and Performance plugin

Island-Performance will be developed as a separate plugin.

Do not tightly couple FPS collection to Island Plus itself.

However, ensure that the satellite system can support:

- Current FPS.
- Average FPS.
- Rolling 1% lows.
- Rolling 0.1% lows.
- Frametime.
- Stuttering warnings.
- Optional CPU and GPU utilization.
- Game-specific performance thresholds.
- Always-visible performance mode.
- Threshold-only visibility mode.
- Configurable sampling intervals.
- Recovery delays.

Example settings:

- Minimum FPS: 360.
- Minimum 1% low: 240.
- Warning activation delay: 2 seconds.
- Recovery delay: 5 seconds.

Example behavior:

If FPS is above the configured threshold and frametime is stable, no performance bubble appears.

If FPS or 1% lows fall below the configured threshold for the required duration, display a performance warning bubble.

Once performance recovers for the configured duration, remove the bubble.

Investigate Intel PresentMon as the future data provider:

https://github.com/GameTechDev/PresentMon

For the initial milestone, implement a simulated performance provider to validate the activity interface.

Clearly distinguish simulated data from real measurements.

Do not claim real-time performance monitoring until an actual measurement provider is implemented and tested.

## 13. Settings UI and user experience

Build a clean settings interface consistent with the original Island design.

Suggested navigation:

- Overview
- Appearance
- Satellite Bubbles
- Position
- Gaming Overlay
- Profiles
- Integrations
- Developer
- Diagnostics

### Overview

- Current Island status.
- Active profile.
- Active activity providers.
- Currently visible bubbles.
- Quick access to Edit Position.

### Satellite Bubbles

- Live preview.
- Bubble direction.
- Maximum bubble count.
- Spacing.
- Priority management.
- Provider-specific visibility.
- Test notification buttons.

### Appearance

- Live preview.
- Size controls.
- Shape controls.
- Colors.
- Transparency.
- Animations.
- Theme import and export.

### Position

- Enable Edit Mode.
- Target monitor.
- Snapping options.
- Reset position.
- Preview maximum bubble footprint.

### Gaming Overlay

- Enable gaming overlay.
- Click-through.
- Prevent focus stealing.
- Fullscreen visibility.
- Gaming-specific animation settings.

### Profiles

- Create, edit, duplicate, and delete profiles.
- Application matching.
- Profile-specific settings.
- Test profile activation.

### Developer

- Local API status.
- Registered activity providers.
- Example activity generator.
- Simulated server warning.
- Simulated download.
- Simulated low battery.
- Simulated FPS warning.
- API documentation.

### Diagnostics

- Application version.
- Upstream compatibility.
- Current monitor and DPI.
- Active foreground application.
- Overlay state.
- Activity event logs.
- Error logs.
- Export diagnostic information.

Avoid introducing unnecessary complexity into the normal user experience.

Advanced settings should be available without overwhelming new users.

## 14. Performance requirements

Island Plus must be suitable for competitive gaming.

The development computer uses:

- AMD Ryzen 7 5800X.
- NVIDIA RTX 3060 Ti.
- 32 GB RAM.
- 2560 × 1440 360 Hz OLED monitor.
- 3440 × 1440 180 Hz ultrawide monitor.

Prioritize:

- Low idle CPU usage.
- Low GPU usage.
- Reasonable memory consumption.
- Event-driven architecture.
- Efficient UI updates.
- No unnecessary window creation.
- No excessive polling.
- Reduced animation cost during gaming.
- No noticeable input interference.

Avoid updating every visual component when only one activity changes.

Avoid unnecessary continuous rendering when the Island is idle.

Measure performance where possible instead of claiming arbitrary resource usage targets.

Include a comparison against the unmodified upstream Island.

## 15. OLED considerations

Provide optional OLED-friendly behavior:

- Reduced brightness for static elements.
- Automatic inactivity dimming.
- Optional hiding of idle satellite bubbles.
- Configurable visibility during long gaming sessions.
- Reduced saturation of persistent indicators.
- Optional periodic position adjustment when explicitly enabled.

OLED-related features must be optional.

Do not automatically move the Island during gaming unless the user has explicitly enabled that behavior.

Preserve the user's selected position by default.

## 16. Repository architecture

Keep the repository modular and extensible.

Suggested conceptual structure:

```text
Island-Plus/
├── src/
│   ├── activities/
│   ├── satellite-bubbles/
│   ├── appearance/
│   ├── positioning/
│   ├── overlay/
│   ├── profiles/
│   ├── integrations/
│   └── settings/
├── examples/
│   ├── server-alert/
│   ├── download-progress/
│   ├── battery-warning/
│   └── simulated-performance/
├── sdk/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── UPSTREAM_COMPATIBILITY.md
│   ├── SATELLITE_API.md
│   ├── PLUGIN_DEVELOPMENT.md
│   ├── GAMING_OVERLAY.md
│   ├── CUSTOMIZATION.md
│   └── TESTING.md
├── tests/
├── AGENTS.md
├── README.md
└── LICENSE
```

This structure is conceptual.

Adapt it to the actual upstream codebase, extension model, and chosen architecture.

If a fork is required, preserve upstream history, attribution, licensing, and a maintainable strategy for integrating future upstream updates.

Do not copy the entire upstream application into a new unrelated architecture unnecessarily.

## 17. Development roadmap

### Phase 0: Research

- Inspect the upstream repository.
- Verify plugin and API capabilities.
- Determine the appropriate architecture.
- Verify licensing requirements.
- Document limitations and integration options.
- Establish a baseline build.

### Phase 1: Satellite Bubble Foundation

- Preserve the original primary Island.
- Implement the centralized activity manager.
- Render multiple simultaneous satellite bubbles.
- Implement activity creation, updates, completion, and removal.
- Keep the primary Island anchored.
- Add automatic bubble positioning.
- Implement compact and expanded bubble states.
- Add simulated activity providers.
- Add basic satellite settings.
- Add automated tests.

This is the first major implementation milestone.

### Phase 2: Positioning and customization

- Implement direct drag-and-drop positioning.
- Implement Edit Mode.
- Add multi-monitor support.
- Add snapping and alignment guides.
- Add size customization.
- Add appearance settings.
- Add persistent configuration.

### Phase 3: Gaming overlay and profiles

- Implement safe external gaming overlay behavior.
- Add click-through mode.
- Prevent focus stealing.
- Add application-specific profiles.
- Add automatic profile switching.
- Test with Rocket League in borderless mode.

### Phase 4: Developer ecosystem

- Finalize the versioned activity API.
- Add integration documentation.
- Add example plugins.
- Add external application support.
- Add authentication and permission controls.
- Prepare the foundation for separately distributed plugins.

### Phase 5: Polish and distribution

- Improve animations.
- Improve visual consistency.
- Optimize resource usage.
- Add configuration import and export.
- Improve diagnostics.
- Create installation and update instructions.
- Prepare releases.
- Explore upstream pull requests.

## 18. Testing requirements

Test the following scenarios:

### Primary Island

- Idle state without music.
- Active music playback.
- Active video playback.
- Existing notifications.
- Existing expanded views.
- Original Island functionality without satellite activities.

### Satellite bubbles

- Single active bubble.
- Multiple simultaneous bubbles.
- Rapid activity updates.
- Duplicate activity IDs.
- Activity completion.
- Provider disconnection.
- Expiration.
- Dismissal.
- Snoozing.
- Priority changes.
- Overflow behavior.
- Bubble positioning near screen edges.

### Positioning

- Drag-and-drop.
- Cancel and save.
- Different DPI scales.
- Different resolutions.
- Multiple monitors.
- Monitor disconnection.
- Profile switching.
- Position persistence after restarting.

### Gaming

- Windowed games.
- Borderless fullscreen games.
- Click-through.
- Keyboard and controller input.
- Mouse input.
- Focus changes.
- Alt-tab.
- Fullscreen detection.
- Overlay visibility.
- Resource usage.

### Compatibility

- Existing Island themes.
- Existing plugins.
- Existing media controls.
- Upstream version changes.
- Microsoft Store and GitHub builds where applicable.

Document anything that requires manual testing on a real Windows computer.

## 19. Working with me

I am available to help with manual testing and decisions.

I can:

- Run Windows builds.
- Install dependencies.
- Test the original Island.
- Test the modified Island.
- Test Rocket League.
- Test multiple monitors.
- Test click-through behavior.
- Test drag-and-drop positioning.
- Compare gaming performance.
- Provide screenshots.
- Provide logs.
- Test future plugins.
- Give feedback on UI and animations.

When manual assistance is necessary, provide precise instructions and explain what result you expect.

Do not repeatedly ask for confirmation on minor implementation decisions.

Make reasonable decisions independently and document them.

## 20. Initial deliverables

Start by researching the upstream repository and creating the project documentation.

Then proceed with Phase 1 implementation.

The first functional demonstration should show:

1. The original primary Island displaying its normal idle or media state.
2. An independently appearing server warning bubble.
3. An independently appearing download progress bubble.
4. An independently appearing low battery bubble.
5. An independently appearing simulated FPS warning bubble.
6. All four bubbles visible simultaneously.
7. Independent updates to each bubble.
8. Independent removal of each bubble.
9. No movement of the primary Island when bubbles appear or disappear.
10. A basic settings interface for controlling satellite visibility and placement.

Do not stop after producing a plan, documentation, or mockup.

Implement as much of the first functional milestone as possible.

Run available tests, fix issues, and provide a runnable development build.

At the end of the milestone, report:

- Architectural approach and justification.
- Implemented functionality.
- Build and run instructions.
- Test results.
- Known limitations.
- Upstream compatibility considerations.
- Manual testing instructions.
- Recommended next steps.

Maintain an AGENTS.md file and technical documentation so Codex and Claude Code can continue working on the project without losing context.

Begin by inspecting the repository and the official Island for Windows source code.
