#!/usr/bin/env python3
import argparse
import csv
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SKILL_ROOT = Path(__file__).resolve().parents[1]
PROFILES_DIR = SKILL_ROOT / 'profiles'
RUNTIME_ROOT = SKILL_ROOT / 'runtime-remotion'
RUNTIME_CASE_DIR = RUNTIME_ROOT / 'case'
RUNTIME_PUBLIC_CASE_DIR = RUNTIME_ROOT / 'public' / 'case'


def load_text(path: Path) -> str:
    if not path.exists():
        return ''
    return path.read_text(encoding='utf-8').strip()


def load_captions(path: Path) -> dict:
    if not path.exists():
        return {}
    out = {}
    with path.open('r', encoding='utf-8') as f:
        reader = csv.reader(f)
        for row in reader:
            if not row:
                continue
            key = row[0].strip()
            value = ','.join(row[1:]).strip() if len(row) > 1 else ''
            if key:
                out[key] = value
    return out


def list_images(images_dir: Path):
    allowed = {'.jpg', '.jpeg', '.png', '.webp'}
    images = [p for p in images_dir.iterdir() if p.is_file() and p.suffix.lower() in allowed]
    return sorted(images, key=lambda p: p.name)


def fill_focus_captions(images, base_captions, focus_indexes, template):
    captions = dict(base_captions)
    template = template or []
    template_i = 0
    for idx in focus_indexes:
        if idx < 0 or idx >= len(images):
            continue
        name = images[idx].name
        if captions.get(name):
            continue
        if template_i < len(template):
            captions[name] = template[template_i]
            template_i += 1
    return captions


def copy_case_to_runtime(case_dir: Path):
    runtime_images_dir = RUNTIME_CASE_DIR / 'images'
    runtime_public_images_dir = RUNTIME_PUBLIC_CASE_DIR / 'images'
    runtime_images_dir.mkdir(parents=True, exist_ok=True)
    runtime_public_images_dir.mkdir(parents=True, exist_ok=True)

    for target_dir in (runtime_images_dir, runtime_public_images_dir):
        for child in target_dir.iterdir():
            if child.name == '.gitkeep':
                continue
            if child.is_file():
                child.unlink()
            else:
                shutil.rmtree(child)

    images = list_images(case_dir / 'images')
    for image in images:
        shutil.copy2(image, runtime_images_dir / image.name)
        shutil.copy2(image, runtime_public_images_dir / image.name)

    bgm = None
    for candidate in ('bgm.mp3', 'bgm.wav', 'bgm.m4a'):
        src = case_dir / candidate
        if src.exists():
            shutil.copy2(src, RUNTIME_CASE_DIR / candidate)
            shutil.copy2(src, RUNTIME_PUBLIC_CASE_DIR / candidate)
            bgm = f'case/{candidate}'
            break

    return images, bgm


def build_payload(case_dir: Path, profile: dict):
    images, bgm = copy_case_to_runtime(case_dir)
    if not images:
        raise SystemExit(f'No images found in {case_dir / "images"}')

    shot_plan = profile.get('shotPlan', {})
    focus_indexes = shot_plan.get('focusImageIndexes', [2, 6])
    captions = load_captions(case_dir / 'captions.csv')
    captions = fill_focus_captions(images, captions, focus_indexes, shot_plan.get('captionTemplate', []))

    title = load_text(case_dir / 'title.txt') or profile.get('copy', {}).get('title', '')
    cover_note = load_text(case_dir / 'cover_note.txt') or profile.get('copy', {}).get('coverNote', '')
    outro_text = load_text(case_dir / 'outro.txt') or profile.get('copy', {}).get('outroText', '')
    cover_image = load_text(case_dir / 'cover_image.txt') or (f"case/images/{images[-1].name}" if images else '')

    style_tokens = profile.get('tokens', {})
    shot_plan_out = {
        'profile': profile.get('id'),
        'focusImageIndexes': focus_indexes,
        'captionMode': shot_plan.get('captionMode', 'focus-only'),
        'captionTemplate': shot_plan.get('captionTemplate', []),
    }

    payload = {
        'profile': profile.get('id'),
        'title': title,
        'coverNote': cover_note,
        'outroText': outro_text,
        'coverImage': cover_image,
        'focusImageIndexes': focus_indexes,
        'bgm': bgm,
        'styleTokens': style_tokens,
        'shotPlan': shot_plan_out,
        'images': [
            {
                'fileName': image.name,
                'path': f'case/images/{image.name}',
                'caption': captions.get(image.name, ''),
            }
            for image in images
        ],
    }
    return payload, style_tokens, shot_plan_out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--case-dir', required=True)
    parser.add_argument('--profile', default='family-warm')
    parser.add_argument('--render', action='store_true')
    parser.add_argument('--output-name', default='preview-huashu-family-warm.mp4')
    parser.add_argument('--runtime-dir', default=str(RUNTIME_ROOT))
    args = parser.parse_args()

    case_arg = Path(args.case_dir)
    case_dir = (ROOT / case_arg).resolve() if not case_arg.is_absolute() else case_arg.resolve()
    runtime_dir = Path(args.runtime_dir).resolve() if Path(args.runtime_dir).is_absolute() else (ROOT / args.runtime_dir).resolve()
    if runtime_dir != RUNTIME_ROOT:
        raise SystemExit(f'Custom runtime-dir not yet supported in MVP: {runtime_dir}')

    profile_path = PROFILES_DIR / f'{args.profile}.json'
    if not profile_path.exists():
        raise SystemExit(f'Profile not found: {profile_path}')

    profile = json.loads(profile_path.read_text(encoding='utf-8'))
    payload, style_tokens, shot_plan = build_payload(case_dir, profile)

    (case_dir / 'style_tokens.json').write_text(json.dumps(style_tokens, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (case_dir / 'shot_plan.json').write_text(json.dumps(shot_plan, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (case_dir / 'mixcut.input.json').write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (RUNTIME_CASE_DIR / 'style_tokens.json').write_text(json.dumps(style_tokens, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (RUNTIME_CASE_DIR / 'shot_plan.json').write_text(json.dumps(shot_plan, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (RUNTIME_CASE_DIR / 'mixcut.input.json').write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    result = {
        'ok': True,
        'case_dir': str(case_dir),
        'profile': profile.get('id'),
        'image_count': len(payload['images']),
        'style_tokens': str(case_dir / 'style_tokens.json'),
        'shot_plan': str(case_dir / 'shot_plan.json'),
        'mixcut_input': str(case_dir / 'mixcut.input.json'),
    }

    if args.render:
        cmd = ['node', 'scripts/render-mixcut.mjs', f'--output={args.output_name}']
        subprocess.run(cmd, cwd=RUNTIME_ROOT, check=True)
        result['rendered'] = str(RUNTIME_ROOT / 'out' / args.output_name)

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
