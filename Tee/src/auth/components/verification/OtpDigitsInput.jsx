export default function OtpDigitsInput({
  otp,
  inputRefs,
  onChange,
  onKeyDown,
  onPaste,
}) {
  return (
    <div
      className="flex-center"
      style={{ gap: "var(--space-3)", justifyContent: "center" }}
    >
      {otp.map((digit, idx) => (
        <input
          key={idx}
          ref={inputRefs[idx]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => onChange(idx, e.target.value)}
          onKeyDown={(e) => onKeyDown(idx, e)}
          onPaste={onPaste}
          style={{
            width: 48,
            height: 48,
            borderRadius: "var(--radius-full)",
            background: digit ? "#FFFFFF" : "#EDF7ED",
            border: digit ? "2px solid var(--color-primary)" : "2px solid #C8E6C9",
            textAlign: "center",
            fontSize: "var(--fs-xl)",
            fontWeight: "var(--fw-bold)",
            color: "#111827",
            outline: "none",
            transition: "all var(--transition-fast)",
            boxShadow: digit ? "var(--shadow-card)" : "none",
            cursor: "text",
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "var(--color-primary)";
            e.target.style.background = "#FFFFFF";
            e.target.style.boxShadow = "0 0 0 3px rgba(46, 125, 50, 0.2)";
            e.target.style.transform = "scale(1.06)";
          }}
          onBlur={(e) => {
            e.target.style.transform = "scale(1)";
            if (!digit) {
              e.target.style.borderColor = "#C8E6C9";
              e.target.style.background = "#EDF7ED";
              e.target.style.boxShadow = "none";
            } else {
              e.target.style.boxShadow = "var(--shadow-card)";
            }
          }}
          aria-label={`Digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}
