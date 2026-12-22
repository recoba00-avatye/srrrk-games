# 사운드 크레딧 (D-65)

모두 **CC0 1.0** (퍼블릭 도메인, 표기 의무 없음, 상업 이용·가공 가능). 표기는 감사 표시로 남김.
작업 환경에서 kenney.nl·opengameart.org·freesound·itch.io 접속이 막혀 있어, 같은 파일의 GitHub 배포본에서 받았음.

## 배경음 (assets/audio/bgm_*.mp3, 따로 파일)
| 파일 | 원본 | 제작 |
|---|---|---|
| bgm_field.mp3 (사냥, 90초 루프, A 단조) | rpg-battle-system/music/theme-16.ogg | Pixel-boy · Sparklin Labs (Superpowers Asset Packs) |
| bgm_boss.mp3 (보스, 62초 루프, D 단조) | rpg-battle-system/music/theme-10.ogg | 〃 |

받은 곳: https://github.com/sparklinlabs/superpowers-asset-packs

## 효과음 (assets/audio/sfx/*.mp3, 게임 안에는 base64로 넣음)
| 키 | 원본 | 팩 |
|---|---|---|
| swing | knife_slice | Kenney RPG Audio |
| hit1~3 | impact_punch_medium_000~002 | Kenney Impact Sounds |
| crit | impact_punch_heavy_000 + impact_plate_heavy_000 | Kenney Impact Sounds |
| hurt / block | impact_punch_heavy_001 / impact_plate_medium_000 | Kenney Impact Sounds |
| bell / ice | impact_bell_heavy_000 / impact_glass_medium_000 | Kenney Impact Sounds |
| slash / coin | draw_knife_1 / handle_coins | Kenney RPG Audio |
| tg / tgbig / zap / silence | low_down / low_three_tone / zap_1 / phaser_down_1 | Kenney Digital Audio |
| boom | explosion_crunch_000 + low_frequency_explosion_000 | Kenney Sci-fi Sounds |
| fire / shield / slime | thruster_fire_000 / force_field_000 / slime_000 | Kenney Sci-fi Sounds |
| drop / lvup / clear / lose | jingles_pizzi_16 / jingles_steel_2 / jingles_pizzi_10 / jingles_pizzi_7 | Kenney Music Jingles |
| tap / card | click3 / switch2 | Kenney UI Audio |
| fswing / dodge | woosh-2 / woosh-1 | Superpowers Medieval Fantasy |
| growl1·2 / win | monster-1·2 / victory-1 | Superpowers Medieval Fantasy |
| kill / holy / heal | kill / magic-1 / power-up | Superpowers Ninja Adventure |
| bossin / hurry | GB/fanfares boss_appears / time_running_out | Beatscribe homebrew_vgm |

받은 곳
- Kenney 팩(Kenney Vleugels, kenney.nl): Godot 포팅 GitHub 배포본 github.com/Boyquotes/kenney-impact-sounds-for-godot · kenney-rpg-audio-for-godot · kenney-digital-audio-for-godot · kenney-sci-fi-sounds-for-godot · kenney-music-jingles-for-godot, github.com/Calinou/kenney-ui-audio
- Superpowers: github.com/sparklinlabs/superpowers-asset-packs (medieval-fantasy, ninja-adventure)
- Beatscribe: github.com/Beatscribe/homebrew_vgm

## 가공
`python3 tools/audio/build_audio.py <원본 폴더> assets/audio`
- 효과음: 앞 무음 제거 → 길이 자르기 → 끝 페이드 → 최대 -1 dBFS → mp3 모노 32 kHz 56 kbps (crit·boom은 두 소리를 섞음)
- 배경음: -16 LUFS로 맞춤 → mp3 스테레오 96 kbps. 게임은 원본 루프 길이(90.46초 / 61.71초)에서 되감아 끊김 없이 반복
- 소리 확인은 파형·음높이 분석으로 골랐음(작업 환경에서 직접 들어 볼 수 없었음)
