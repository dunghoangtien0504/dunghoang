---
name: "source-command-sab-viral"
description: "Tạo content viral với hook mạnh cho FB, IG, TikTok, YouTube"
---

# source-command-sab-viral

Use this skill when the user asks to run the migrated source command `sab-viral`.

## Command Template

# SAB Viral Command

Activate **Viral Content Skill** để research real-time trend và viết content viral có hook mạnh cho Facebook, Instagram, TikTok, YouTube.

## Agent
Load `agents/02-marketing-agent.md` (chuyên gia kéo traffic & viral content)

## Skill
Load `skills/viral-content/SKILL.md` và tất cả references.

## Usage
```
/sab-viral [platform] [chủ đề]
```

**Ví dụ:**
- `/sab-viral facebook kinh doanh online` — Post Facebook viral về kinh doanh
- `/sab-viral tiktok sức khỏe` — TikTok script viral về sức khỏe
- `/sab-viral instagram marketing` — Caption IG viral về marketing
- `/sab-viral youtube productivity` — Hook + outline YouTube về năng suất
- `/sab-viral all [chủ đề]` — Viết content cho tất cả 4 platform

## Workflow BẮT BUỘC
1. Nhận platform + chủ đề từ user
2. **RESEARCH REAL-TIME:** WebSearch tìm content đang viral về chủ đề đó
3. Phân tích pattern, hook, emotion đang hoạt động
4. Báo cáo findings ngắn gọn cho user
5. Đề xuất 2-3 angle khác nhau
6. User chọn → Viết content hoàn chỉnh theo format platform
7. Optional: Adapt cho platform khác nếu cần

## Lưu ý
- KHÔNG viết content mà không research real-time trước
- Mỗi content phải có ít nhất 2 biến thể hook để user chọn
- Luôn giải thích TẠI SAO hook này sẽ viral
