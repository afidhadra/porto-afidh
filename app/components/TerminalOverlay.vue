<script setup lang="ts">
import {
  aboutText,
  articles,
  contactText,
  experiments,
  site,
  stackText,
  works,
} from "~/data/content";
import { toggleTheme, trapTab, useTerminalOpen } from "~/composables/useSiteUi";

const open = useTerminalOpen();
const router = useRouter();
const input = ref("");
const inputEl = ref<HTMLInputElement | null>(null);
const scrollEl = ref<HTMLDivElement | null>(null);
const lines = ref<string[]>([]);
const history = ref<string[]>([]);
const histIdx = ref(-1);
const cwd = ref<string[]>([]);
const draft = ref("");
const liveText = ref("");
const dialogEl = ref<HTMLElement | null>(null);
let returnFocusEl: HTMLElement | null = null;

type Node =
  | { type: "dir"; children: Record<string, Node> }
  | { type: "file"; content: string };

function file(content: string): Node {
  return { type: "file", content };
}
function dir(children: Record<string, Node>): Node {
  return { type: "dir", children };
}

const root: Node = dir({
  "about.txt": file(aboutText),
  "contact.txt": file(contactText),
  "stack.txt": file(stackText),
  works: dir(
    Object.fromEntries(
      works.map((w) => [
        `${w.slug}.md`,
        file(
          `${w.title.toUpperCase()}\n${"─".repeat(w.title.length)}\n${w.category} · ${w.stack.join(", ")}\n\n${w.description}\n\nrepo: github.com/${site.handle}/${w.repo}`,
        ),
      ]),
    ),
  ),
  articles: dir(
    Object.fromEntries(
      articles.map((a) => [
        `${a.slug}.md`,
        file(`${a.title}\n${"─".repeat(Math.min(a.title.length, 40))}\n\n${a.excerpt}\n\n${a.category} · ${a.readTime}`),
      ]),
    ),
  ),
  lab: dir(
    Object.fromEntries(
      experiments.map((e) => [
        `${e.slug}.md`,
        file(`${e.title}\n${"─".repeat(e.title.length)}\n\n${e.description}\n\ntech: ${e.tech}`),
      ]),
    ),
  ),
  demos: dir(
    Object.fromEntries(
      works.map((w) => [
        `${w.slug}.txt`,
        file(`${w.title} — source code\n\ngithub.com/${site.handle}/${w.repo}`),
      ]),
    ),
  ),
});

const HELP = [
  "Available commands",
  "help            list available commands",
  "ls [path]       list files in a directory",
  "cd [path]       change directory",
  "cat <file>      print a file",
  "tree [path]     show the directory tree",
  "pwd             print working directory",
  "open [path]     leave the terminal and open the real page",
  "whoami          who you're talking to",
  "history         show command history",
  "echo <text>     print text",
  "theme           toggle light and dark",
  "clear           clear the screen",
  "exit            leave terminal mode",
  "Tab completes paths, ↑ ↓ walk through history, Ctrl+L clears.",
].join("\n");

function resolve(path: string[]): Node | null {
  let node: Node = root;
  for (const seg of path) {
    if (node.type !== "dir") return null;
    if (!Object.hasOwn(node.children, seg)) return null;
    node = node.children[seg]!;
  }
  return node;
}

function parsePath(raw: string): string[] | null {
  if (!raw) return [...cwd.value];
  if (raw === "~" || raw === "/") return [];
  if (raw === "..") return cwd.value.slice(0, -1);
  const segments = raw.split("/");
  let base: string[];
  if (segments[0] === "~") {
    base = [];
    segments.shift();
  } else {
    base = raw.startsWith("/") ? [] : [...cwd.value];
  }
  for (const seg of segments) {
    if (!seg || seg === ".") continue;
    if (seg === "..") base.pop();
    else base.push(seg);
  }
  return base;
}

function prompt() {
  return `guest@afidh:${cwd.value.length ? "/" + cwd.value.join("/") : "~"}$`;
}

function print(text: string) {
  lines.value.push(...text.split("\n"));
}

function treeLines(node: Node, prefix: string, out: string[]) {
  if (node.type !== "dir") return;
  const entries = Object.entries(node.children);
  entries.forEach(([name, child], i) => {
    const last = i === entries.length - 1;
    const label = child.type === "dir" ? `${name}/` : name;
    out.push(`${prefix}${last ? "└── " : "├── "}${label}`);
    if (child.type === "dir") treeLines(child, prefix + (last ? "    " : "│   "), out);
  });
}

function openRealPage(raw?: string): string {
  const path = parsePath(raw ?? "") ?? [];
  const head = path[0];
  if (!raw || !head) return "/";
  if (head === "works") return "/works";
  if (head === "articles" || head === "blog") return "/blog";
  if (head === "lab") return "/lab";
  if (head === "demos") return "/demos";
  return "/";
}

function run(rawLine: string) {
  const before = lines.value.length;
  const line = rawLine.trim();
  lines.value.push(`${prompt()} ${line}`);
  if (!line) return;
  history.value.push(line);
  histIdx.value = history.value.length;
  const [cmd, ...args] = line.split(/\s+/);
  const arg = args.join(" ");

  switch (cmd) {
    case "help":
      print(HELP);
      break;
    case "ls": {
      const path = parsePath(args[0] ?? "");
      const node = path ? resolve(path) : null;
      if (!node) print(`ls: ${args[0]}: No such file or directory`);
      else if (node.type === "file") print(args[0] ?? "");
      else
        print(
          Object.entries(node.children)
            .map(([name, child]) => (child.type === "dir" ? `${name}/` : name))
            .join("   "),
        );
      break;
    }
    case "cd": {
      if (!args[0] || args[0] === "~") {
        cwd.value = [];
        break;
      }
      const path = parsePath(args[0]);
      const node = path ? resolve(path) : null;
      if (node?.type === "dir") cwd.value = path!;
      else print(`cd: ${args[0]}: No such directory`);
      break;
    }
    case "cat": {
      const path = args[0] ? parsePath(args[0]) : null;
      const node = path ? resolve(path) : null;
      if (node?.type === "file") print(node.content);
      else print(`cat: ${args[0] ?? ""}: No such file`);
      break;
    }
    case "tree": {
      const path = parsePath(args[0] ?? "");
      const node = path ? resolve(path) : null;
      if (!node || node.type !== "dir") print(`tree: ${args[0] ?? "~"}: No such directory`);
      else {
        const out = [args[0] ?? (cwd.value.length ? `/${cwd.value.join("/")}` : "~")];
        treeLines(node, "", out);
        print(out.join("\n"));
      }
      break;
    }
    case "pwd":
      print(cwd.value.length ? `/${cwd.value.join("/")}` : "~");
      break;
    case "whoami":
      print(`${site.name} — ${site.role}. ${site.bioLines.join(" ")}`);
      break;
    case "history":
      print(history.value.map((h, i) => `  ${i + 1}  ${h}`).join("\n") || "(empty)");
      break;
    case "echo":
      print(args.join(" "));
      break;
    case "theme":
      toggleTheme();
      print("theme toggled");
      break;
    case "clear":
      lines.value = [];
      break;
    case "open": {
      const target = openRealPage(args[0]);
      open.value = false;
      router.push(target);
      break;
    }
    case "exit":
    case "quit":
      open.value = false;
      break;
    default:
      print(`zsh: command not found: ${cmd}. Try \`help\`.`);
  }
  liveText.value = lines.value.slice(before).join("\n");
  scrollBottom();
}

function scrollBottom() {
  nextTick(() => {
    if (scrollEl.value) scrollEl.value.scrollTop = scrollEl.value.scrollHeight;
  });
}

function submit() {
  const value = input.value;
  input.value = "";
  run(value);
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "ArrowUp") {
    e.preventDefault();
    if (histIdx.value === history.value.length) draft.value = input.value;
    if (histIdx.value > 0) {
      histIdx.value--;
      input.value = history.value[histIdx.value] ?? "";
    }
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (!history.value.length) return;
    if (histIdx.value < history.value.length - 1) {
      histIdx.value++;
      input.value = history.value[histIdx.value] ?? "";
    } else {
      histIdx.value = history.value.length;
      input.value = draft.value;
    }
  } else if (e.key === "l" && e.ctrlKey) {
    e.preventDefault();
    lines.value = [];
  } else if (e.key === "Tab") {
    if (e.shiftKey) {
      trapTab(e, dialogEl.value);
      return;
    }
    e.preventDefault();
    const parts = input.value.split(/\s+/);
    const last = parts[parts.length - 1] ?? "";
    const slash = last.lastIndexOf("/");
    const dirPart = slash >= 0 ? last.slice(0, slash + 1) : "";
    const prefix = slash >= 0 ? last.slice(slash + 1) : last;
    const basePath = parsePath(dirPart ? dirPart.replace(/\/$/, "") : "") ?? cwd.value;
    const node = resolve(basePath);
    if (node?.type === "dir") {
      const matches = Object.keys(node.children).filter((name) =>
        name.startsWith(prefix),
      );
      if (matches.length === 1) {
        parts[parts.length - 1] = dirPart + matches[0];
        input.value = parts.join(" ");
      } else if (matches.length > 1) {
        liveText.value = matches.join("   ");
        lines.value.push(`${prompt()} ${input.value}`, matches.join("   "));
        scrollBottom();
      }
    }
  }
}

const BANNER = [
  "    _    _____ ___ ____  _   _ ",
  "   / \\  |  ___|_ _|  _ \\| | | |",
  "  / _ \\ | |_   | || | | | |_| |",
  " / ___ \\|  _|  | || |_| |  _  |",
  "/_/   \\_\\_|   |___|____/|_| |_|",
  "                                 ( afidh adra — terminal mode )",
  "",
  "The whole site, minus the eye candy. Type a command or click one below.",
  "",
].join("\n");

watch(open, (v) => {
  if (v) {
    returnFocusEl =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!lines.value.length) print(BANNER);
    nextTick(() => inputEl.value?.focus());
  } else {
    returnFocusEl?.focus();
  }
});

onMounted(() => {
  const handler = (e: KeyboardEvent) => {
    if (!open.value) return;
    if (e.key === "Escape") {
      open.value = false;
      return;
    }
    // Tab inside the input belongs to completion, not the focus trap
    if (e.target === inputEl.value) return;
    trapTab(e, dialogEl.value);
  };
  window.addEventListener("keydown", handler);
  onBeforeUnmount(() => window.removeEventListener("keydown", handler));
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[70] grid place-items-center bg-black/75 p-3 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Terminal mode"
      ref="dialogEl"
      @click.self="open = false"
    >
      <div class="flex h-[82vh] w-full max-w-4xl flex-col border border-th-border-hard bg-[#101010] text-neutral-200 shadow-2xl">
        <div class="flex items-center justify-between border-b border-neutral-800 px-4 py-2.5 text-xs text-neutral-400">
          <span class="flex gap-1.5" aria-hidden="true">
            <span class="size-2.5 rounded-full bg-neutral-700" />
            <span class="size-2.5 rounded-full bg-neutral-700" />
            <span class="size-2.5 rounded-full bg-neutral-700" />
          </span>
          <span class="font-mono">guest@afidh: ~</span>
          <button type="button" class="tracking-[0.3em] hover:text-th-accent" @click="open = false">
            EXIT ×
          </button>
        </div>
        <div ref="scrollEl" class="flex-1 overflow-y-auto px-4 py-4 font-mono text-[13px] leading-relaxed sm:px-6" data-lenis-prevent>
          <pre class="whitespace-pre-wrap break-words">{{ lines.join("\n") }}</pre>
          <span class="sr-only" aria-live="polite">{{ liveText }}</span>
          <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-th-accent">
            <button v-for="c in ['help', 'ls', 'cat about.txt', 'tree', 'exit']" :key="c" type="button" class="hover:underline" @click="run(c)">
              [{{ c }}]
            </button>
          </div>
          <form class="sticky bottom-0 mt-4 flex items-center gap-2 bg-[#101010] py-2" @submit.prevent="submit">
            <label class="shrink-0 text-th-accent" :for="'term-input'">{{ prompt() }}</label>
            <input
              id="term-input"
              ref="inputEl"
              v-model="input"
              type="text"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              class="w-full bg-transparent text-base caret-th-accent outline-none sm:text-[13px]"
              aria-label="Terminal input"
              @keydown="onKeydown"
            />
            <span class="term-caret text-th-accent" aria-hidden="true">▊</span>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>
