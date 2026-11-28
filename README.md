# Dashboard Starter

ชุด Dashboard ที่แยกจาก w-profile สำหรับนำไปเริ่มโปรเจกต์ใหม่ หรือคัดลอกส่วนประกอบไปยังแอป Next.js ที่มีอยู่

## โหมดเดโม

โปรเจกต์นี้ใช้ข้อมูลจำลองทั้งหมด ไม่มีฐานข้อมูล, API, ระบบ login และไม่ต้องตั้งค่า environment variables

- ข้อมูลตั้งต้นอยู่ใน `lib/demo/seed.ts` และ `lib/demo/mock-data.ts`
- `lib/demo/store.ts` เก็บข้อมูลในหน่วยความจำของแท็บ การแก้ไขจะหายเมื่อรีโหลดหน้า

## เริ่มใช้งานแยก

ใช้ Node.js 22 ขึ้นไป แล้วรันในโฟลเดอร์นี้

```sh
npm ci
npm run dev
```

เปิด http://localhost:3000/Dashboard หากพอร์ต 3000 ถูกใช้งาน ให้รัน `npm run dev -- --port 3001`

## สิ่งที่รวมมา

- Sidebar ยุบและขยายได้ พร้อม overlay บนมือถือ
- Navbar, subheader และพื้นที่เนื้อหาที่เลื่อนแยกจาก sidebar
- หน้า Overview, Notes, Projects, Settings และ User Role
- Search สำหรับค้นหาหน้าใน navigation พร้อมคีย์ลัด Cmd/Ctrl+K, ปิดด้วย Escape และคืน focus
- ธีม light, dark และ system บันทึกใน localStorage ด้วย key `dashboard-theme`
- Root tokens สี OKLCH, neutral palette, spacing, typography, radius, shadow และ motion
- การ์ดโปรโมตกรอบสองชั้น พร้อมปุ่มสีอ่อน
- Skills และ rules ที่ใช้ดูแล UI ของ Dashboard
- package-lock.json สำหรับติดตั้ง dependencies ชุดเดียวกัน

## ไฟล์ที่ควรแก้ก่อนใช้

- `lib/dashboard-config.ts` ตั้งชื่อ workspace, ผู้ใช้ และการ์ดโปรโมต
- `components/dashboard/nav.ts` ตั้งเส้นทาง, ชื่อเมนู และไอคอน เส้นทางปัจจุบันใช้ `/Dashboard` แบบตัว D ใหญ่
- `app/tokens.css` ปรับค่าสีของ `:root` และ `.dark`
- `app/globals.css` เชื่อม tokens กับ utilities ของ Tailwind และกำหนด base styles
- `app/layout.tsx` ตั้ง metadata และฟอนต์ Inter/Anuphan
- `app/Dashboard/*/page.tsx` ใส่ข้อมูลและการทำงานของโปรเจกต์จริง

ส่วนแบรนด์ถูกแทนด้วย Workspace และ Demo user สำหรับ starter นี้ การ์ดโปรโมตใช้ example.com และควรเปลี่ยน URL ใน config ก่อนเผยแพร่

หน้า User Role เป็นตัวอย่าง UI ข้อมูลสมาชิกและตัวเลือก role เป็นข้อมูลสาธิต ยังต้องเชื่อม backend, การบันทึก, authentication และ authorization ของโปรเจกต์ปลายทาง ปุ่ม Account ใน starter แสดงลิงก์ Dashboard และ Settings

## ย้ายไปยัง Next.js ที่มีอยู่

1. คัดลอก `components/dashboard`, `components/command-menu*`, `components/theme-toggle.tsx`, `lib/dashboard-config.ts` และ `lib/utils.ts`
2. คัดลอก `app/Dashboard` หรือสร้าง route group แล้วใช้ `DashboardShell` เป็น layout ตามโครงสร้างแอปปลายทาง
3. รวม tokens จาก `app/tokens.css` และ mapping `@theme inline` ใน globals.css เข้ากับ design system ปลายทาง ตรวจชื่อ token ที่ซ้ำก่อนรวม
4. ให้ root layout ครอบด้วย `ThemeProvider` และวาง `themeScript` ใน head ตามตัวอย่าง app/layout.tsx หากมี theme provider อยู่แล้ว ให้เชื่อม Navbar กับตัวเดิม
5. ตั้ง alias `@/*` ให้ชี้ root source ของแอป ตาม tsconfig.json ที่แนบมา
6. ติดตั้ง dependencies และใช้ Tailwind v4 หากแอปปลายทางมี Tailwind/PostCSS อยู่แล้ว ให้ใช้ pipeline เดิม โดยนำเข้า tokens และ theme mapping เพิ่ม
7. เชื่อมข้อมูลจริงและตั้งสิทธิ์เข้าถึง route ฝั่งเซิร์ฟเวอร์

## Dependencies

ชุด runtime ใช้ Next.js, React, React DOM, Base UI สำหรับ account menu และ Lucide สำหรับไอคอน เวอร์ชันระบุใน package.json และล็อกใน package-lock.json

เครื่องมือพัฒนาใช้ TypeScript, ESLint และ Tailwind v4 ผ่าน @tailwindcss/turbopack ตั้งค่าใน next.config.ts

ฟอนต์ใช้ next/font/google ซึ่งดาวน์โหลดตอน build เครื่องที่ build จึงต้องเข้าถึง Google Fonts หรือเปลี่ยนเป็นฟอนต์ local ของโปรเจกต์

## Tokens

ค่าที่สืบทอดจากเว็บเดิมอยู่ใน tokens.css แบ่งเป็น primitive และ semantic

- `--color-gray-100` ถึง `--color-gray-1200` เป็น neutral palette
- `--color-canvas`, `--color-surface`, `--color-surface-muted` เป็นพื้นผิว
- `--color-text`, `--color-text-muted` เป็นข้อความ
- `--color-border`, `--color-ring`, `--color-primary` เป็นขอบ, focus และสีหลัก
- `--color-success`, `--color-warning`, `--color-danger` เป็นสถานะ
- `--color-dashboard-*` ใช้กำหนดพื้นผิว Dashboard โดยเฉพาะ
- `--panel-padding`, `--radius-panel-inner` ใช้กับกรอบสองชั้น
- `--spacing-*`, `--shadow-*`, `--duration-*`, `--ease-standard` ใช้กับระยะ, เงา และ motion

เพิ่ม `dark` บน html เพื่อใช้ชุดสีมืด ThemeProvider ดูแลการเลือก light/dark/system และติดตาม system preference

## Skills และกฎสำหรับ coding agents

`.agents/skills` มี better-ui, better-accessibility, better-layout, better-colors, better-typography, better-writing, double-border, animate และ animation-performance พร้อมเอกสารอ้างอิงของแต่ละ skill

- better-* มาจาก https://github.com/jakubkrehel/skills
- animate และ animation-performance มาจาก https://github.com/emilkowalski/skills
- double-border เป็น skill ที่สร้างขึ้นสำหรับโปรเจกต์ต้นทาง
- skills-lock.json เก็บที่มาและ hash ของ skills ที่ติดตั้งด้วย CLI
- AGENTS.md และ .cursor/rules ระบุแนวทางการทำงานกับ starter

Skills เป็นแนวทางให้ coding agent ใช้ตอนพัฒนา ไม่ต้องโหลดใน runtime ของเว็บ

## ตรวจงาน

```sh
npm run typecheck
npm run lint
npm run build
```

ดูผลการตรวจของชุดที่ส่งมอบใน VALIDATION.md

# Dashboard-Demo
