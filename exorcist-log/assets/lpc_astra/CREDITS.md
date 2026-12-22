# 아스트라 LPC 스프라이트 크레딧·라이선스

출처: Universal LPC Spritesheet Character Generator (https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) 의 레이어를 합성·팔레트 교체했다. 합성 스크립트: `tools/lpc_astra/build_astra_sprites.py` + `sprite_specs.py`.

**라이선스 원칙(D-48)**: 공유 조건(share-alike)이 없는 쪽(CC0 > OGA-BY 3.0 > CC-BY)을 골랐다. CC-BY-SA·GPL만 있는 레이어는 쓰지 않았다. 모든 레이어는 저작자 표시가 필수이므로 게임 내 크레딧 화면과 스토어 설명에 아래 목록을 넣는다.

임시 에셋이다. 사용자가 새 에셋을 뽑으면 교체한다.

| 시트 | 셀 크기 | 쓰인 곳 |
|---|---|---|
| me.png | 64px | 셀레네(플레이어): 여성 체형·인간 여성 머리·흰 긴 생머리·하늘색 긴소매·남색 가죽 갑옷·남색 망토·차콜 바지·검은 부츠·단검 |
| b1.png | 160px | 1장 보스 균열집행관: 강철 판금·그레이트헬름·적갈색 망토·장검 |
| b2.png | 160px | 2장 보스 절벽감시자: 도마뱀 체형·박쥐 날개·사슬갑옷·철퇴 |
| b3.png | 160px | 3장 보스 잿빛 포식자: 회색 털 미노타우로스형(wartotaur)·어깨 갑주·몽둥이 |
| b4.png | 160px | 4장 보스 봉인 수문장: 황금 판금·아멧 투구·흰 망토·장검 |
| b5.png | 160px | 5장 보스 전선사령관: 뱀파이어 머리·강철 판금·찢긴 망토·뿔·붉은 빛검 |
| m11.png | 160px | 파쇄 방패대장 |
| m12.png | 160px | 집행병 대장 |
| m21.png | 64px | 추적자 우두머리 |
| m22.png | 160px | 수문병 대장 |
| m31.png | 160px | 포자 군락왕 |
| m32.png | 160px | 고사목 수호왕 |
| m41.png | 64px | 봉인 궁수장 |
| m42.png | 160px | 봉인기사단장 |
| m51.png | 160px | 균열창병 대장 |
| m52.png | 160px | 집행기사 선봉장 |

시트 배치: `meta.json`의 각 구간(walk·atk·cast·hurt·idle)은 y 오프셋·프레임 수·행 수(4행 = 위·왼쪽·아래·오른쪽). 큰 무기를 든 보스는 160px 셀.

| 레이어 | 원본 경로 | 저작자 | 원래 라이선스(택1) | 선택 | 출처 |
|---|---|---|---|---|---|
| Body Color | body/bodies/female | Benjamin K. Smith (BenCreating), bluecarrot16, TheraHedwig, Evert, MuffinElZangano, Durrani, Pierre Vigier (pvigier), ElizaWy, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-ladies https://opengameart.org/content/lpc-7-womens-shirts https://opengameart.org/content/lpc-jump-expanded https://opengameart.org/content/lpc-be-seated https://opengameart.org/content/lpc-revised-character-basics https://gitlab.com/vagabondgame/lpc-characters https://opengameart.org/content/lpc-male-jumping-animation-by-durrani https://opengameart.org/content/lpc-runcycle-and-diagonal-walkcycle |
| Human Female | head/heads/human/female | bluecarrot16, Benjamin K. Smith (BenCreating), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/ https://opengameart.org/content/lpc-character-bases |
| Pants | legs/pants/thin | bluecarrot16, JaidynReiman, ElizaWy, Joe White, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, GPL 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites http://opengameart.org/content/lpc-clothing-updates https://opengameart.org/content/lpc-expanded-pants |
| Revised Boots | feet/boots/revised | ElizaWy, JaidynReiman, Stephen Challener (Redshrike), Johannes Sjölund (wulax) | OGA-BY 3.0 | **OGA-BY 3.0** | https://github.com/ElizaWy/LPC/tree/main/Characters/Clothing https://opengameart.org/content/lpc-expanded-sit-run-jump-more https://opengameart.org/content/lpc-expanded-socks-shoes |
| Longsleeve 2 | torso/clothes/longsleeve/longsleeve2 | ElizaWy, JaidynReiman, Stephen Challener (Redshrike), Johannes Sjölund (wulax) | OGA-BY 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-revised-character-basics https://github.com/ElizaWy/LPC/tree/main/Characters/Clothing https://opengameart.org/content/lpc-expanded-sit-run-jump-more https://opengameart.org/content/lpc-expanded-simple-shirts |
| Leather | torso/armour/leather | Johannes Sjölund (wulax), bluecarrot16, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-clothing-updates https://opengameart.org/content/lpc-expanded-armor |
| Leather | torso/armour/leather/female | Michael Whitlock (bigbeargames), Matthew Krohn (makrohn), Johannes Sjölund (wulax), bluecarrot16, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-combat-armor-for-women https://opengameart.org/content/lpc-clothing-updates https://opengameart.org/content/lpc-expanded-armor |
| Solid | cape/solid/fg | bluecarrot16, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-curly-hair-elven-ears-white-cape-with-blue-trim-and-more https://opengameart.org/content/lpc-roman-armor http://opengameart.org/content/lpc-clothing-updates |
| Long straight | hair/long_straight | JaidynReiman, thecilekli, bluecarrot16 | CC0 | **CC0** | https://opengameart.org/content/lpc-long-straight-hair-with-12-colors https://opengameart.org/content/lpc-hair https://opengameart.org/content/lpc-expanded-hair |
| Dagger | weapon/sword/dagger | bluecarrot16, Johannes Sjölund (wulax), Matthew Krohn (makrohn) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-extended-weapon-animations |
| Body Color | body/bodies/male | bluecarrot16, JaidynReiman, Benjamin K. Smith (BenCreating), Evert, Eliza Wyatt (ElizaWy), TheraHedwig, MuffinElZangano, Durrani, Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-male-jumping-animation-by-durrani https://opengameart.org/content/lpc-runcycle-and-diagonal-walkcycle https://opengameart.org/content/lpc-revised-character-basics https://opengameart.org/content/lpc-be-seated https://opengameart.org/content/lpc-runcycle-for-male-muscular-and-pregnant-character-bases-with-modular-heads https://opengameart.org/content/lpc-jump-expanded https://opengameart.org/content/lpc-character-bases |
| Human Male | head/heads/human/male | bluecarrot16, Benjamin K. Smith (BenCreating), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-character-bases |
| Pants | legs/pants/male | bluecarrot16, JaidynReiman, ElizaWy, Matthew Krohn (makrohn), Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, GPL 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-expanded-pants |
| Armour | feet/armour/plate | Matthew Krohn (makrohn), Johannes Sjölund (wulax) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites |
| Plate | torso/armour/plate/male | Napsio (Vitruvian Studio), JaidynReiman, bluecarrot16, Michael Whitlock (bigbeargames), Johannes Sjölund (wulax) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-combat-armor-for-women |
| Greathelm | hat/helmet/greathelm | bluecarrot16 | OGA-BY 3.0, CC-BY 3.0, CC-BY 4.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-helmets https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Longsword | weapon/sword/longsword | Johannes Sjölund (wulax), bluecarrot16 | OGA-BY 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-extended-weapon-animations |
| Armour | legs/armour/plate | bluecarrot16, JaidynReiman, Michael Whitlock (bigbeargames), Matthew Krohn (makrohn), Johannes Sjölund (wulax) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites |
| Armour | arms/armour/plate/male | Michael Whitlock (bigbeargames), Matthew Krohn (makrohn), Johannes Sjölund (wulax), bluecarrot16, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites http://opengameart.org/content/lpc-clothing-updates |
| Lizard male | head/heads/lizard/male | bluecarrot16, Benjamin K. Smith (BenCreating), Nila122 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/drakes-and-lizardfolk https://opengameart.org/content/lpc-character-bases |
| Chainmail | torso/chainmail | Johannes Sjölund (wulax), Napsio (Vitruvian Studio), JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites |
| Batlike Lizard Wings | body/wings/bat | ElizaWy, JaidynReiman | OGA-BY 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-wings-new-animations |
| Mace | weapon/blunt/mace | Johannes Sjölund (wulax), bluecarrot16 | OGA-BY 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-extended-weapon-animations |
| Wartotaur | head/heads/wartotaur | bluecarrot16, Evert, Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/tower-defense-prototyping-assets-4-monsters-some-tiles-a-background-image https://opengameart.org/content/wartotaur-4-directions https://opengameart.org/content/lpc-folk |
| Bauldron | shoulders/bauldron | Nila122, JaidynReiman | GPL 2.0, GPL 3.0, OGA-BY 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/more-lpc-clothes-and-hair |
| Club | weapon/blunt/club | bluecarrot16 | OGA-BY 3.0+, GPL 3.0, CC-BY 4.0 | **CC-BY 4.0** | https://opengameart.org/content/lpc-more-weapons |
| Armet | hat/helmet/armet | bluecarrot16, Johannes Sjölund (wulax), JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Vampire | head/heads/vampire | Stephen Challener (Redshrike), bluecarrot16 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-folk |
| Tattered | cape/tattered/fg | Nila122, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-curly-hair-elven-ears-white-cape-with-blue-trim-and-more https://opengameart.org/content/lpc-roman-armor |
| Upward Horns | hat/accessory/horns_upward | bluecarrot16 | OGA-BY 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-helmets https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Glowsword | weapon/sword/glowsword | bluecarrot16, tskaufma, Johannes Sjölund (wulax) | OGA-BY 3.0, CC-BY-SA 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-glow-sword https://opengameart.org/content/lpc-extended-weapon-animations |
| Pauldrons | shoulders/pauldrons | Matthew Krohn (makrohn), Johannes Sjölund (wulax), bluecarrot16, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites http://opengameart.org/content/lpc-clothing-updates |
| Kettle helm | hat/helmet/kettle | Johannes Sjölund (wulax), JaidynReiman, Napsio (Vitruvian Studio) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Orc male | head/heads/orc/male | bluecarrot16, Matthew Krohn (makrohn), Stephen Challener (Redshrike), Zi Ye | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/four-characters-my-lpc-entries https://opengameart.org/content/sinbad-the-ogre https://opengameart.org/content/lpc-male-sheets https://opengameart.org/content/lpc-character-bases |
| Hood | hat/cloth/hood | Johannes Sjölund (wulax), JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Sugarloaf greathelm | hat/helmet/sugarloaf | bluecarrot16 | CC-BY 3.0, CC-BY 4.0, OGA-BY 3.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-helmets https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Zombie | body/bodies/zombie | Stephen Challener (Redshrike), Johannes Sjölund (wulax), Sander Frenken (castelonia), Benjamin K. Smith (BenCreating), bluecarrot16 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-zombie https://opengameart.org/content/lpc-character-bases |
| Frankenstein | head/heads/frankenstein | Stephen Challener (Redshrike), bluecarrot16 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-folk |
| Gnarled staff | weapon/magic/gnarled | bluecarrot16 | OGA-BY 3.0+, GPL 3.0, CC-BY 4.0 | **CC-BY 4.0** | https://opengameart.org/content/lpc-more-weapons |
| Troll | head/heads/troll | bluecarrot16, AntumDeluge, Tuomo Untinen (reemax) | CC-BY 3.0 | **CC-BY 3.0** | https://opengameart.org/content/musclemanogreminotaur https://opengameart.org/content/trolls-0 https://opengameart.org/content/lpc-folk |
| Skeleton | body/bodies/skeleton | bluecarrot16, Napsio, JaidynReiman, Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-skeleton https://opengameart.org/content/lpc-character-bases |
| Skeleton | head/heads/skeleton | bluecarrot16, Napsio, JaidynReiman, Johannes Sjölund (wulax), Stephen Challener (Redshrike) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles https://opengameart.org/content/lpc-medieval-fantasy-character-sprites https://opengameart.org/content/lpc-skeleton https://opengameart.org/content/lpc-character-bases |
| Legion | hat/helmet/legion | bluecarrot16, Nila122, JaidynReiman, Matthew Krohn (makrohn), Johannes Sjölund (wulax) | OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-roman-armor https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Crossbow | weapon/ranged/crossbow | bluecarrot16, drjamgo@hotmail.com | CC0 | **CC0** | https://opengameart.org/content/lpc-crossbow-final |
| Plumage | hat/accessory/plumage | ElizaWy | OGA-BY 3.0, CC-BY-SA 3.0, CC-BY-SA 4.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-realistic-helmet-pack https://opengameart.org/content/lpc-expanded-hats-facial-helmets |
| Legion skirt | legs/skirts/legion | bluecarrot16, Nila122, JaidynReiman | OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-roman-armor http://opengameart.org/content/lpc-clothing-updates https://opengameart.org/content/lpc-expanded-armour |
| Legion | torso/armour/legion | Napsio (Vitruvian Studio), JaidynReiman, bluecarrot16, Nila122 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-roman-armor |
| Legion | shoulders/legion | Nila122 | OGA-BY 3.0, CC-BY-SA 3.0, GPL 2.0, GPL 3.0 | **OGA-BY 3.0** | https://opengameart.org/content/lpc-roman-armor |

## UI 아이콘

Lucide (https://lucide.dev, lucide-static 0.460.0), ISC License. Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.
