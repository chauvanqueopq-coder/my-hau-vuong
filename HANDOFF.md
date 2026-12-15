# Mỹ Hầu Vương (Tây Du Ký) 2.5.1 — Handoff & Hướng Dẫn Tiếp Tục Dự Án

Đây là bản dựng lại bằng **React + TypeScript + Vite** của game thẻ bài cổ trang **Mỹ Hầu Vương (Tây Du Ký) 2.5.1** (dữ liệu trích xuất từ APK gốc + thiết kế chiến đấu/sự kiện theo phong cách **Đại Minh Chủ**).

- **Nhánh `source`** (nhánh này): Chứa toàn bộ mã nguồn (`src/`, `public/`, `package.json`, `vite.config.ts`, `server.mjs`).
- **Nhánh `main`**: Chứa bản build tĩnh (`dist/`) phục vụ trực tiếp trên GitHub Pages tại:
  https://chauvanqueopq-coder.github.io/my-hau-vuong/

---

## 1. Cách khởi chạy & build ở môi trường mới

```bash
npm install
npx tsc --noEmit
npm run build
```

Để chạy server preview nội bộ (port `5173`):
```bash
node server.mjs
```
*(Nếu dùng trên Antigravity cloud VM, chạy `node server.mjs` với `IsDaemon: true` để giữ server sống).*

### Cách đẩy bản cập nhật lên GitHub Pages (nhánh `main`)
`vite.config.ts` đã cấu hình `base: './'` và toàn bộ đường dẫn tài nguyên dùng `./assets/...` nên bản `dist/` chạy trực tiếp trên GitHub Pages:
1. Build mới nhất: `npm run build`
2. Chuyển/sync nội dung thư mục `dist/` sang nhánh `main` của repo `chauvanqueopq-coder/my-hau-vuong` (giữ nguyên các asset tĩnh nếu không đổi, xóa file `assets/index-*.js` và `assets/index-*.css` cũ trước khi chép file mới từ `dist/assets/`).
3. Commit & push nhánh `main`. GitHub Pages sẽ tự động cập nhật sau ~1 phút.

---

## 2. Kiến trúc mã nguồn

- **`src/types/game.ts`**: Toàn bộ kiểu dữ liệu (`PlayerState`, `OwnedHero` gồm `goldTier` Đột phá Hoàng Kim, `BattleUnit`, `BattleSimulation`, v.v.).
- **`src/data/generated/*.json`** & **`src/data/gameDb.ts`**: Dữ liệu gốc từ APK (`heroes.json`, `levels.json`, `scenes.json`, `npcs.json`, `equips.json`, `horses.json`, `magics.json`, `books.json`, `combines.json`, `mifa.json`, `liudao.json`, `arenaShop.json`, `templeTasks.json`, `towerLevels.json`, `vipConfig.json`, `geniusConfig.json`, `spriteManifest.json`, ...).
- **`src/context/GameContext.tsx`**: State tổng lưu `localStorage`, hồi Thể Lực/Nguyên Khí theo thời gian, các hàm nâng cấp, chiêu mộ, Đột phá Hoàng Kim (`breakthroughGold`), tẩy luyện Thiên Phú Linh Thú, sự kiện, GM Tool.
- **`src/engine/combat.ts`**:
  - `buildPlayerBattleUnits`: Tính chỉ số đội hình + Buff Lục Đạo + Thiên Thư + Kim Thân/Mật Pháp + Đột phá Hoàng Kim.
  - `buildEnemySquad(npcId, stageLevel, count, difficulty, powerMultiplier)`: Tạo đội hình địch tối đa 8v8, có Boss (ô 0) & Hộ Vệ tinh anh (ô 1).
  - `simulateBattle`: Mô phỏng lượt đánh, so Tiên Lực quyết định đánh trước, xuất chiêu Pháp Bảo.
- **`src/components/`**:
  - `HeroScrollCard.tsx`: Thẻ tướng toàn thân dạng cuộn tranh cổ trang + hiệu ứng viền vàng rực `goldShimmerSweep` khi Đột phá Hoàng Kim (Cấp 1–3).
  - `GmToolModal.tsx`: Công cụ GM (`🛠️ GM`) gồm 5 tab (`Tài Nguyên`, `Tướng` có nút nhận 7 Thần Tướng VIP toàn thân, `Trang Bị`, `Tiến Độ`, `Hệ Thống`), tự ẩn khi ở màn hình `login`, `create`, `intro`, `battle`.
  - `TopHud.tsx`, `BottomNav.tsx`: Thanh trạng thái và điều hướng.
- **`src/screens/`**:
  - `CampaignScreen.tsx`: **Map Giang Hồ** tách riêng, thanh cuộn chọn đủ **36 Chương**, thẻ ải gỗ/đỏ son Boss, độ khó tăng tiến lên tới **8v8** địch ở các chương sau.
  - `LiudaoScreen.tsx`: **Leo Tháp Lục Đạo** tách riêng + Rương mốc 5 tầng + chọn Buff cộng thật vào trận.
  - `BattleScreen.tsx`: Màn hình chiến đấu theo phong cách Đại Minh Chủ — nút tốc độ `1X/2X` góc phải, 8 thẻ tướng bán trong suốt hướng mặt vào giữa, tên chiêu thức nổi, hiệu ứng lao đánh & nổ trúng đích gọn gàng, nút `Bỏ qua`, màn hình kết quả có nút `Xem lại` (Replay) và `Đồng ý`.
  - `FormationScreen.tsx`: Tiên Trận, xem chi tiết trang bị, Đột phá Hoàng Kim, lắp Thiên Thư, Hợp Thể Tiên Hữu.
  - `AdventureScreen.tsx`: 12 sự kiện lớn gồm **Đại Minh Chủ** (Trường Tài Tỷ Võ + Đại Chiến Thập Nhị Kim Thần), **Hoa Đăng Thiên Giới**, **Hành Tẩu Dã Ngoại** (3 map đánh thật + Shop), **Long Cung Tầm Bảo / Đảo Đào Hoa** (3 cấp đảo + Cướp Tàu đánh thật), **Giường Hàn Ngọc**, **Quà 7 Ngày**, **Boss Thế Giới**, **Bàn Đào**, **Tụ Bảo**, **Bái Phật**, **Đổi Quà**, **Thiên Thư**.
  - `GuildAndPowerScreen.tsx`: Bang Hội/Liên Minh, Long Châu • Luyện Đan • Ám Khí, Chat Thế Giới & Liên Minh.
  - `EquipScreen.tsx`, `HeroesScreen.tsx`, `ArenaScreen.tsx`, `DuobaoScreen.tsx`, `ShopScreen.tsx` (gồm 14 cấp VIP), `TempleAndTasksScreen.tsx` (Bách Tính Cầu Nguyện + Công Đức Tháp 100 cấp), `HomeScreen.tsx`, `IntroComicScreen.tsx`, `LoginScreen.tsx`, `CreateCharacterScreen.tsx`.

---

## 3. Lưu ý quan trọng & Sở thích của người dùng

1. **Không dùng hiệu ứng que/tia SVG bay thẳng** trong `BattleScreen.tsx` — người dùng không thích các đường kẻ que chiêu thức, giữ nguyên hiệu ứng lao đánh và nổ trúng đích sạch sẽ.
2. **Tách biệt rõ Map Giang Hồ và Leo Tháp** — không gộp chung hai màn hình này.
3. **Tài nguyên gốc 100% trích xuất từ APK `com.apowo.godhelp.uc_7273.com.apk`**:
   - **149/149 tướng toàn thân trong suốt gốc** (`public/assets/sprites/friend*_a.png`) + **349 ảnh dải chiến đấu gốc** (`*_c.png`) + **36 ảnh Thú Cưỡi toàn thân gốc** (`pet*_a.png`) đều đã đăng ký trong `src/data/generated/spriteManifest.json`.
   - **46 bộ animation hiệu ứng chiêu thức gốc Cocos2d** + **3 UI Effect gốc** (`ui_huashen`, `ui_heti`, `ui_chuancheng`) nằm tại `public/assets/battle_fx/` và `src/data/generated/battleFxManifest.json`, phát trực tiếp bằng `src/components/SpriteFxPlayer.tsx`.
   - Giao diện đồng bộ chuẩn bản gốc *Mỹ Hầu Vương Mobile*: TopHud xanh ngọc trong suốt, HomeScreen bản đồ đảo nổi `bg_shenmiao_22.png` với biển gỗ chỉ đường, BattleScreen dải tướng thoáng không hộp đục, Trận Hình/Tìm Tiên 3 Tiên Sơn/Đài Chiêu Tiên/Hóa Thần/Siêu Độ/Thần Miếu Vuốt & Lắc & Cướp Tín Đồ/Thần Nông Đỉnh/Vạn Thần Điện/Tiên Minh Chiến/Kỳ Vận & Giftcode theo tông giấy cuộn sáng cổ trang.
4. **Ngôn ngữ**: Luôn giao tiếp ngắn gọn, rõ ràng bằng tiếng Việt.
