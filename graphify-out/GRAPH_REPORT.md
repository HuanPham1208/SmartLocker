# Graph Report - SmartLocker  (2026-12-01)

## Corpus Check
- 35 files · ~10,370 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: .graphify-bak 1, .example 1, (none) 1)

## Summary
- 247 nodes · 417 edges · 34 communities (13 shown, 21 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `767f6dd1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AGENTS.md
- SPEC.md — SmartLocker App
- smartlocker.sql
- index.ts
- package.json
- expo
- dependencies
- authStore.ts
- compilerOptions
- 202612010001_auth_account_link_and_rls.sql
- metro.config.js
- theme.ts
- AuthState
- scripts
- babel-preset-expo@~54.0.10
- expo-constants@~18.0.0
- expo-linking
- expo-status-bar
- react-dom@19.1.0
- react-native-screens@~4.16.0
- zustand

## God Nodes (most connected - your core abstractions)
1. `useAuthStore` - 18 edges
2. `react-native` - 14 edges
3. `Button()` - 12 edges
4. `ScreenContainer()` - 12 edges
5. `getSupabaseClient()` - 12 edges
6. `RoleHomeScreen()` - 11 edges
7. `SPEC.md — SmartLocker App` - 11 edges
8. `account` - 10 edges
9. `trading_session` - 10 edges
10. `react` - 10 edges

## Surprising Connections (you probably didn't know these)
- `AdminHomeScreen()` --calls--> `RoleHomeScreen()`  [EXTRACTED]
  app/(admin)/index.tsx → src/features/auth/RoleHomeScreen.tsx
- `LoginScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/(auth)/login.tsx → src/features/auth/authStore.ts
- `RegisterScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/(auth)/register.tsx → src/features/auth/authStore.ts
- `ResetPasswordScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/(auth)/reset-password.tsx → src/features/auth/authStore.ts
- `ShipperHomeScreen()` --calls--> `RoleHomeScreen()`  [EXTRACTED]
  app/(shipper)/index.tsx → src/features/auth/RoleHomeScreen.tsx

## Import Cycles
- None detected.

## Communities (34 total, 21 thin omitted)

### Community 0 - "AGENTS.md"
Cohesion: 0.17
Nodes (11): 10. Điều kiện hoàn thành, 1. Vai trò, 2. Quy tắc bắt buộc, 3. Công nghệ và quy ước, 4. Kiến trúc thư mục, 5. Database và Supabase, 6. Role và quyền, 7. Trạng thái Locker và IoT (+3 more)

### Community 1 - "SPEC.md — SmartLocker App"
Cohesion: 0.13
Nodes (14): 10. Phạm vi triển khai, 1. Mục tiêu, 2. Công nghệ sử dụng, 3.1. Người dùng, 3.2. Shipper, 3.3. Admin, 3. Vai trò và chức năng, 4. Quy tắc nghiệp vụ chính (+6 more)

### Community 2 - "smartlocker.sql"
Cohesion: 0.16
Nodes (27): account, activity_log, complaint_history, complaints, controller_device, idx_account_role, idx_activity_account_time, idx_complaint_account (+19 more)

### Community 3 - "index.ts"
Cohesion: 0.11
Nodes (23): AdminHomeScreen(), LoginScreen(), RegisterScreen(), ResetPasswordScreen(), WelcomeScreen(), ShipperHomeScreen(), UserHomeScreen(), expo-router (+15 more)

### Community 4 - "package.json"
Cohesion: 0.21
Nodes (11): devDependencies, tailwindcss@^3.4.17, @types/react@~19.1.0, typescript@~5.9.2, main, name, private, version (+3 more)

### Community 5 - "expo"
Cohesion: 0.18
Nodes (10): typedRoutes, expo, experiments, name, orientation, plugins, scheme, slug (+2 more)

### Community 6 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, expo-router@~6.0.0, expo-secure-store@~15.0.8, react@19.1.0, react-native@0.81.5, react-native-reanimated@~4.1.1, react-native-safe-area-context@~5.6.0, react-native-url-polyfill@4.0.0 (+7 more)

### Community 7 - "authStore.ts"
Cohesion: 0.19
Nodes (19): AuthBootstrap(), AuthNavigation(), RootLayout(), @supabase/supabase-js, loadIdentity(), loginWithEmail(), logout(), registerWithEmail() (+11 more)

### Community 8 - "compilerOptions"
Cohesion: 0.22
Nodes (8): expo/tsconfig.base, compilerOptions, baseUrl, paths, strict, types, extends, include

### Community 10 - "202612010001_auth_account_link_and_rls.sql"
Cohesion: 0.16
Nodes (8): account_auth_user_id_unique, on_auth_user_created_smartlocker, on_auth_user_email_updated_smartlocker, public.claim_verified_legacy_account(), public.current_account_id(), public.current_app_role(), public.handle_auth_user_email_update(), public.handle_new_auth_user()

### Community 11 - "metro.config.js"
Cohesion: 0.25
Nodes (7): config, { getDefaultConfig }, { withNativeWind }, expo@~54.0.0, nativewind@^4.2.1, expo, nativewind

### Community 12 - "theme.ts"
Cohesion: 0.40
Nodes (4): colors, radius, spacing, typography

### Community 15 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, android, ios, start, typecheck, web

## Knowledge Gaps
- **1 isolated node(s):** `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 98 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `index.ts` to `package.json`, `dependencies`, `authStore.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SPEC.md — SmartLocker App` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `package.json`, `metro.config.js`, `babel-preset-expo@~54.0.10`, `expo-constants@~18.0.0`, `expo-linking`, `expo-status-bar`, `react-dom@19.1.0`, `react-native-screens@~4.16.0`, `zustand`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11295681063122924 - nodes in this community are weakly interconnected._
- **Why does `AuthState` connect `AuthState` to `authStore.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._