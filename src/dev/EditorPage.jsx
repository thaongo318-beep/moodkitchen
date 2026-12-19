// =====================================================================
// TRANG CHỈNH SỬA DÀNH CHO CHỦ WEBSITE – chỉ có khi chạy `npm run dev`
// trên máy của bạn (địa chỉ http://localhost:5173/#/chinh-sua).
// Trang này KHÔNG có trong website công khai (bản build bỏ hẳn tệp này).
// =====================================================================
import { useMemo, useState } from "react";
import themeSource from "../styles/theme.css?raw";
import vi from "../locales/vi.json";
import zh from "../locales/zh-CN.json";
import "./editor.css";

const OVERRIDE_KEY = "mk-editor-theme";

// Đọc các biến trong theme.css: tên, giá trị, lời giải thích, nhóm
function parseTheme(src) {
  const vars = [];
  let group = "";
  for (const line of src.split("\n")) {
    const g = line.match(/\/\*\s*-+\s*(.+?)\s*-+\s*\*\//);
    if (g && !line.includes(":")) group = g[1];
    const m = line.match(
      /^\s*(--[\w-]+):\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/,
    );
    if (m)
      vars.push({ name: m[1], value: m[2].trim(), note: m[3] ?? "", group });
  }
  return vars;
}
const isHex = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
const toPickerHex = (v) => {
  let h = v.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return "#" + h.slice(0, 6);
};

function download(name, content, type = "text/plain") {
  const url = URL.createObjectURL(
    new Blob([content], { type: `${type};charset=utf-8` }),
  );
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  });
  a.click();
  URL.revokeObjectURL(url);
}
async function saveToSource(file, content) {
  const res = await fetch("/__mk-editor/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file, content }),
  });
  if (!res.ok) throw new Error(await res.text());
}

export default function EditorPage() {
  const [tab, setTab] = useState("theme");
  return (
    <div className="mk-editor">
      <h1>Chỉnh sửa giao diện và nội dung</h1>
      <p className="hint">
        Chỉ dành cho chủ website, chỉ chạy trên máy của bạn. Thay đổi chỉ được
        ghi vào mã nguồn khi bấm “Lưu vào mã nguồn”. Sau đó làm theo mục “Cập
        nhật website” trong hướng dẫn để đưa lên mạng.
      </p>
      <div className="mk-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "theme"}
          onClick={() => setTab("theme")}
        >
          Màu sắc và giao diện
        </button>
        <button
          role="tab"
          aria-selected={tab === "text"}
          onClick={() => setTab("text")}
        >
          Chữ tiếng Việt / tiếng Trung
        </button>
      </div>
      {tab === "theme" ? <ThemeEditor /> : <TextEditor />}
    </div>
  );
}

function ThemeEditor() {
  const defaults = useMemo(() => parseTheme(themeSource), []);
  const [values, setValues] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(OVERRIDE_KEY)) ?? {};
    } catch {
      return {};
    }
  });
  const [msg, setMsg] = useState("");
  const apply = (next) => {
    setValues(next);
    localStorage.setItem(OVERRIDE_KEY, JSON.stringify(next));
    for (const v of defaults) {
      if (next[v.name] != null)
        document.documentElement.style.setProperty(v.name, next[v.name]);
      else document.documentElement.style.removeProperty(v.name);
    }
  };
  const current = (v) => values[v.name] ?? v.value;
  const buildCss = () =>
    themeSource.replace(/^(\s*)(--[\w-]+):\s*([^;]+);/gm, (all, sp, name) =>
      values[name] != null ? `${sp}${name}: ${values[name]};` : all,
    );
  const groups = [...new Set(defaults.map((v) => v.group))];
  return (
    <section>
      <div className="mk-actions">
        <button
          className="btn primary"
          onClick={async () => {
            try {
              await saveToSource("src/styles/theme.css", buildCss());
              localStorage.removeItem(OVERRIDE_KEY);
              setMsg("Đã lưu vào src/styles/theme.css.");
            } catch (e) {
              setMsg("Không lưu được: " + e.message);
            }
          }}
        >
          Lưu vào mã nguồn
        </button>
        <button
          className="btn ghost"
          onClick={() => (
            apply({}),
            setMsg("Đã khôi phục giao diện mặc định (chưa lưu).")
          )}
        >
          Khôi phục mặc định
        </button>
        <button
          className="btn ghost"
          onClick={() =>
            download(
              "moodkitchen-giao-dien.json",
              JSON.stringify(values, null, 2),
              "application/json",
            )
          }
        >
          Xuất tệp cấu hình
        </button>
        <label className="btn ghost">
          Nhập tệp cấu hình
          <input
            type="file"
            accept=".json,application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                apply(JSON.parse(await f.text()));
                setMsg("Đã nhập cấu hình (chưa lưu).");
              } catch {
                setMsg("Tệp không đúng định dạng.");
              }
            }}
          />
        </label>
        <button
          className="btn ghost"
          onClick={() => download("theme.css", buildCss(), "text/css")}
        >
          Tải theme.css
        </button>
      </div>
      {msg && <p className="notice">{msg}</p>}
      <div className="mk-preview">
        <strong>Xem trước:</strong>
        <button className="btn primary">Nút chính</button>
        <button className="btn ghost">Nút phụ</button>
        <span className="chips">
          <button className="chip">Ô chưa chọn</button>
          <button className="chip selected">Ô đã chọn</button>
        </span>
        <span className="badge ok">Đã đối chiếu nguồn</span>
      </div>
      {groups.map((g) => (
        <fieldset key={g} className="mk-group">
          <legend>{g}</legend>
          {defaults
            .filter((v) => v.group === g)
            .map((v) => (
              <div key={v.name} className="mk-row">
                <label htmlFor={`mk-${v.name}`}>
                  <code>{v.name}</code>
                  <small>{v.note}</small>
                </label>
                {isHex(current(v)) && (
                  <input
                    type="color"
                    aria-label={`Chọn màu ${v.name}`}
                    value={toPickerHex(current(v))}
                    onChange={(e) =>
                      apply({ ...values, [v.name]: e.target.value })
                    }
                  />
                )}
                <input
                  id={`mk-${v.name}`}
                  type="text"
                  value={current(v)}
                  onChange={(e) =>
                    apply({ ...values, [v.name]: e.target.value })
                  }
                />
                {values[v.name] != null && (
                  <button
                    className="linklike"
                    onClick={() => {
                      const next = { ...values };
                      delete next[v.name];
                      apply(next);
                    }}
                  >
                    mặc định
                  </button>
                )}
              </div>
            ))}
        </fieldset>
      ))}
    </section>
  );
}

function TextEditor() {
  const [texts, setTexts] = useState(() => ({ vi: { ...vi }, zh: { ...zh } }));
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState("");
  const keys = Object.keys(vi).filter((k) => {
    const f = filter.trim().toLowerCase();
    return (
      !f ||
      k.toLowerCase().includes(f) ||
      texts.vi[k].toLowerCase().includes(f) ||
      texts.zh[k].includes(filter.trim())
    );
  });
  const changed = Object.keys(vi).filter(
    (k) => texts.vi[k] !== vi[k] || texts.zh[k] !== zh[k],
  ).length;
  const set = (lang, k, v) =>
    setTexts((t) => ({ ...t, [lang]: { ...t[lang], [k]: v } }));
  return (
    <section>
      <div className="mk-actions">
        <button
          className="btn primary"
          disabled={!changed}
          onClick={async () => {
            try {
              await saveToSource(
                "src/locales/vi.json",
                JSON.stringify(texts.vi, null, 2) + "\n",
              );
              await saveToSource(
                "src/locales/zh-CN.json",
                JSON.stringify(texts.zh, null, 2) + "\n",
              );
              setMsg("Đã lưu. Trang sẽ tự tải lại với chữ mới.");
            } catch (e) {
              setMsg("Không lưu được: " + e.message);
            }
          }}
        >
          Lưu vào mã nguồn ({changed} mục đã sửa)
        </button>
        <button
          className="btn ghost"
          onClick={() => setTexts({ vi: { ...vi }, zh: { ...zh } })}
        >
          Huỷ các thay đổi
        </button>
        <button
          className="btn ghost"
          onClick={() =>
            download(
              "vi.json",
              JSON.stringify(texts.vi, null, 2) + "\n",
              "application/json",
            )
          }
        >
          Tải vi.json
        </button>
        <button
          className="btn ghost"
          onClick={() =>
            download(
              "zh-CN.json",
              JSON.stringify(texts.zh, null, 2) + "\n",
              "application/json",
            )
          }
        >
          Tải zh-CN.json
        </button>
      </div>
      {msg && <p className="notice">{msg}</p>}
      <p className="hint">
        Giữ nguyên các chỗ trong ngoặc nhọn như <code>{"{n}"}</code>,{" "}
        <code>{"{name}"}</code>: website sẽ tự điền số hoặc tên vào đó. Tên món,
        mô tả món nằm trong các tệp ở <code>src/data/recipes/</code> (xem hướng
        dẫn).
      </p>
      <input
        className="mk-filter"
        type="search"
        placeholder="Tìm mục cần sửa, ví dụ: trang chủ, home.title, 首页"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <table className="mk-table">
        <thead>
          <tr>
            <th>Mã mục</th>
            <th>Tiếng Việt</th>
            <th>Tiếng Trung</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => (
            <tr
              key={k}
              className={
                texts.vi[k] !== vi[k] || texts.zh[k] !== zh[k] ? "changed" : ""
              }
            >
              <td>
                <code>{k}</code>
              </td>
              <td>
                <textarea
                  rows={2}
                  value={texts.vi[k]}
                  onChange={(e) => set("vi", k, e.target.value)}
                />
              </td>
              <td>
                <textarea
                  rows={2}
                  lang="zh-CN"
                  value={texts.zh[k]}
                  onChange={(e) => set("zh", k, e.target.value)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
