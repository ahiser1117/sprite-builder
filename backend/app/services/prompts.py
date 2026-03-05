def sprite_generation_prompt(description: str) -> str:
    return f"""Generate a pixel art character sprite with the following description:

"{description}"

Style requirements:
- Pixel art style, 128x128 pixels
- Limited color palette (16-32 colors max)
- Transparent background
- Clean, crisp outlines with no anti-aliasing
- Neutral idle pose, facing forward or slightly angled
- Character should be centered in the frame
- No text, no watermarks, no UI elements
- Retro game aesthetic, similar to 16-bit era sprites

Generate ONLY the sprite image, nothing else."""


def animation_frame_prompt(
    action: str, frame_number: int, total_frames: int
) -> str:
    return f"""Generate the next animation frame for this pixel art character.

Animation action: "{action}"
Frame: {frame_number} of {total_frames}

The first image is the base character sprite. Any subsequent images are the previous animation frames in order.

Requirements:
- Match the original character design EXACTLY (same colors, proportions, outfit, features)
- 128x128 pixels, pixel art style
- Transparent background
- This frame should show natural progression of the "{action}" animation
- Frame {frame_number}/{total_frames} should be {"the starting motion" if frame_number == 1 else "at the midpoint of the motion" if frame_number == total_frames // 2 else "completing/returning to near-idle" if frame_number == total_frames else "a smooth continuation of the motion"}
- Maintain consistent pixel art style with no anti-aliasing
- Keep the character centered in the frame

Generate ONLY the sprite frame image, nothing else."""
