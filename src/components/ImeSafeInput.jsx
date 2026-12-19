import { useEffect, useRef, useState } from "react";

const clean = (s) =>
  String(s ?? "")
    .trim()
    .slice(0, 60);

/**
 * Ô nhập chữ an toàn với bộ gõ (Telex/UniKey/EVKey, bộ gõ tiếng Việt của
 * hệ điều hành, Pinyin tiếng Trung...).
 *
 * - Chữ đang gõ được giữ trong ô (state riêng), không bị trang ghi đè hay
 *   cắt khoảng trắng khi đang gõ -> không mất dấu, không nhảy con trỏ.
 * - Trong lúc bộ gõ đang ghép chữ (compositionstart … compositionend, ví dụ
 *   đang chọn chữ Hán trong Pinyin) KHÔNG gửi tìm kiếm và KHÔNG xử lý phím Enter.
 * - Gửi kết quả (onCommit) sau khi ngừng gõ `delay` mili-giây, khi bấm Enter
 *   hoặc khi rời khỏi ô.
 */
export function ImeSafeInput({
  value = "",
  onCommit,
  delay = 250,
  onKeyDown,
  onChange,
  ...props
}) {
  const [text, setText] = useState(value);
  const composing = useRef(false);
  const sent = useRef(value);
  const timer = useRef(null);

  // Giá trị bên ngoài đổi (bấm "Bỏ hết bộ lọc", quay lại trang...) -> cập nhật ô
  useEffect(() => {
    if (composing.current) return;
    if (clean(value) !== clean(sent.current)) {
      sent.current = value;
      setText(value);
    }
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (v) => {
    clearTimeout(timer.current);
    timer.current = null;
    if (v === sent.current) return;
    sent.current = v;
    onCommit(v);
  };
  const schedule = (v) => {
    clearTimeout(timer.current);
    if (delay <= 0) send(v);
    else timer.current = setTimeout(() => send(v), delay);
  };

  return (
    <input
      {...props}
      value={text}
      onChange={(e) => {
        const v = e.target.value;
        setText(v);
        onChange?.(e);
        if (!composing.current && !e.nativeEvent.isComposing) schedule(v);
      }}
      onCompositionStart={() => {
        composing.current = true;
        clearTimeout(timer.current);
      }}
      onCompositionEnd={(e) => {
        composing.current = false;
        const v = e.currentTarget.value;
        setText(v);
        schedule(v);
      }}
      onKeyDown={(e) => {
        // Enter/phím mũi tên khi đang chọn chữ trong bộ gõ thuộc về bộ gõ, không phải trang
        if (composing.current || e.nativeEvent.isComposing || e.keyCode === 229)
          return;
        if (e.key === "Enter") send(e.currentTarget.value);
        onKeyDown?.(e);
      }}
      onBlur={(e) => {
        if (!composing.current) send(e.currentTarget.value);
        props.onBlur?.(e);
      }}
    />
  );
}
