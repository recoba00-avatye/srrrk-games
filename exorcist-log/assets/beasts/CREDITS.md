# 비인간형 몬스터 스프라이트 크레딧

모두 **CC0 (퍼블릭 도메인)**. 출처 표기 의무는 없지만 감사의 뜻으로 적어 둡니다.

- **Gothicvania Collection**, **Gothicvania Cemetery** — ansimuz (https://ansimuz.itch.io, opengameart.org 배포)
  - 사본 출처: series-ai/jam-ready-assets (CC0 모음)

| 시트 | 원본 | 쓰는 곳 |
|---|---|---|
| hound | hell-hound | 균열 사냥개 |
| hound_ash | hell-hound (잿빛 색 변경) | 잿가루 들개 |
| gato | Cemetery hell-gato | 절벽 추적자, 추적자 우두머리(중간 보스) |
| gato_red | hell-gato (붉은 색 변경) | 포식자 새끼 |
| ghost | ghost | 메아리 망령 |
| wraith | Cemetery ghost (색 변경) | 절벽 망령 |
| beast | hell-beast (초록 색 변경) | 오염 마수, 오염 마수왕(중간 보스) |
| fskull | fire-skull | 점화 해골 |
| night | nightmare | 봉인파괴 악몽마 |
| demon | demon | 균열 대악마(중간 보스) |

가공: 옆모습 프레임을 게임 시트(걷기 4방향×9, 공격 4방향×6, 피격 6, 대기 8)로 재배치, 오른쪽 방향은 좌우 반전, 일부 색조 변경.
재적용: `python3 patch_beasts.py <입력 프로토> <출력 프로토>` (같은 폴더의 meta.json·webp를 읽음, 이미 적용된 파일은 건너뜀).
