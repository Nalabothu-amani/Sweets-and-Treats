// Star rating with a partial fill (e.g. 4.5 -> 90%)
export default function Stars({ rating }) {
  return (
    <span className="stars">
      ★★★★★
      <span className="fill" style={{ "--w": (rating / 5) * 100 + "%" }}>
        ★★★★★
      </span>
    </span>
  );
}
