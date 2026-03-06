def sprite_generation_prompt(description: str) -> str:
    return f"""Generate a pixel art character sprite sheet with the following description:

"{description}"

The image must contain exactly 4 views of the character arranged side by side horizontally, each occupying an equal-width cell:
1. Front view (facing the viewer)
2. 3/4 view (angled between front and side)
3. Side view (profile, facing right)
4. Back view (facing away from the viewer)

Style requirements:
- Pixel art style
- Limited color palette (16-32 colors max)
- Transparent background
- Clean, crisp outlines with no anti-aliasing
- Neutral idle pose in each view
- Each view must show the SAME character with IDENTICAL proportions, colors, and details
- Character should be centered within each cell
- No text, no watermarks, no UI elements, no divider lines between views
- Retro game aesthetic, similar to 16-bit era sprites

Generate ONLY the sprite sheet image, nothing else."""


def animation_strip_prompt(
    action: str, strip_number: int,
) -> str:
    start_frame = (strip_number - 1) * 4 + 1
    end_frame = strip_number * 4
    return f"""Generate a pixel art animation strip for this character.

Animation action: "{action}"
Frames: {start_frame} through {end_frame}

The first image is the character reference sheet (4 views: front, 3/4, side, back). Use it to maintain perfect character consistency.

{"The following images are previously confirmed animation frames. Continue the animation naturally from where the last frame left off." if strip_number > 1 else "This is the first strip of the animation. Start from the beginning of the motion."}

The output image must contain exactly 4 animation frames arranged side by side horizontally, each in an equal-width cell:
- Frame {start_frame}: {"Beginning of the motion" if strip_number == 1 else "Smooth continuation from previous frames"}
- Frame {start_frame + 1}: Progressing through the motion
- Frame {start_frame + 2}: Further progression
- Frame {end_frame}: {"Natural continuation (animation will keep going)" if True else ""}

Requirements:
- Match the original character design EXACTLY (same colors, proportions, outfit, features)
- Pixel art style with no anti-aliasing
- Transparent background
- Each frame should show clear, smooth progression of the "{action}" motion
- Character should be centered within each cell
- No text, no divider lines, no UI elements between frames
- Consistent scale and position across all 4 frames

Generate ONLY the animation strip image, nothing else."""
