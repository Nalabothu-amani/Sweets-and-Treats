import { useRef, useState } from "react";
import { useStore } from "../context/StoreContext";
import { fileToDataUrl } from "../utils/image";

const EMPTY = {
  name: "",
  category: "",
  newCategory: "",
  emoji: "🍰",
  tag: "New",
  desc: "",
  offer: "0",
  p1: "",
  p2: "",
  p3: "",
  imgUrl: "",
};

// Admin form to add a new item to the menu
export default function AddItemForm() {
  const { products, addProduct, notify } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [imgData, setImgData] = useState(""); // picture uploaded from the computer
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const categories = [...new Set(products.map((p) => p.category))];
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const preview = imgData || form.imgUrl.trim();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose a picture file (JPG, PNG or WebP).");
    try {
      setImgData(await fileToDataUrl(file));
      setError("");
    } catch {
      setError("That picture could not be read. Try another one.");
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const category = form.category === "__new" ? form.newCategory.trim() : form.category;
    const prices = [form.p1, form.p2, form.p3].map(Number);
    const offer = Number(form.offer) || 0;

    if (form.name.trim().length < 2) return setError("Enter the item name.");
    if (!category) return setError("Choose a category, or add a new one.");
    if (prices.some((p) => !Number.isFinite(p) || p <= 0)) return setError("Enter the price for ½ kg, 1 kg and 2 kg.");
    if (offer < 0 || offer > 90) return setError("Offer must be between 0 and 90 %.");
    if (!imgData && form.imgUrl.trim() && !/^(https?:\/\/|\/)/.test(form.imgUrl.trim())) {
      return setError("Picture link must start with https://");
    }

    addProduct({
      name: form.name.trim(),
      category,
      offer,
      rating: 0,
      reviews: 0,
      orders: 0,
      emoji: form.emoji.trim() || "🍰",
      tag: form.tag.trim() || "New",
      desc: form.desc.trim() || "Freshly made just for you.",
      img: imgData || form.imgUrl.trim(),
      sizes: [
        { label: "½ kg", price: prices[0], note: "Half kg pack" },
        { label: "1 kg", price: prices[1], note: "1 kg pack" },
        { label: "2 kg", price: prices[2], note: "2 kg pack" },
      ],
    });
    notify(`${form.name.trim()} added to the menu ✅`);
    setForm(EMPTY);
    setImgData("");
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <form className="add-form" onSubmit={submit}>
      <h5 className="mb-3">➕ Add a new item</h5>
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-3">
        <div className="col-md-6">
          <label className="f-label">Item name *</label>
          <input className="form-control" value={form.name} onChange={set("name")} placeholder="e.g. Mango Cheesecake" />
        </div>
        <div className="col-md-6">
          <label className="f-label">Category *</label>
          <select className="form-select" value={form.category} onChange={set("category")}>
            <option value="">Choose...</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
            <option value="__new">➕ New category...</option>
          </select>
          {form.category === "__new" && (
            <input
              className="form-control mt-2"
              placeholder="New category name"
              value={form.newCategory}
              onChange={set("newCategory")}
            />
          )}
        </div>

        <div className="col-md-3 col-6">
          <label className="f-label">Emoji</label>
          <input className="form-control" value={form.emoji} onChange={set("emoji")} maxLength={4} />
        </div>
        <div className="col-md-5 col-6">
          <label className="f-label">Tag (small label)</label>
          <input className="form-control" value={form.tag} onChange={set("tag")} maxLength={18} />
        </div>
        <div className="col-md-4">
          <label className="f-label">Offer (% off)</label>
          <input className="form-control" type="number" min="0" max="90" value={form.offer} onChange={set("offer")} />
        </div>

        <div className="col-12">
          <label className="f-label">Short description</label>
          <input className="form-control" value={form.desc} onChange={set("desc")} placeholder="One line about the item" />
        </div>

        <div className="col-4">
          <label className="f-label">½ kg price (₹) *</label>
          <input className="form-control" type="number" min="1" value={form.p1} onChange={set("p1")} />
        </div>
        <div className="col-4">
          <label className="f-label">1 kg price (₹) *</label>
          <input className="form-control" type="number" min="1" value={form.p2} onChange={set("p2")} />
        </div>
        <div className="col-4">
          <label className="f-label">2 kg price (₹) *</label>
          <input className="form-control" type="number" min="1" value={form.p3} onChange={set("p3")} />
        </div>

        <div className="col-md-6">
          <label className="f-label">Picture from your computer</label>
          <input ref={fileRef} className="form-control" type="file" accept="image/*" onChange={onFile} />
        </div>
        <div className="col-md-6">
          <label className="f-label">...or picture link</label>
          <input
            className="form-control"
            placeholder="https://..."
            value={form.imgUrl}
            onChange={set("imgUrl")}
            disabled={!!imgData}
          />
        </div>

        {preview && (
          <div className="col-12">
            <div className="add-preview">
              <img src={preview} alt="Preview" onError={(e) => (e.currentTarget.style.display = "none")} />
              <span>Picture preview</span>
              {imgData && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => {
                    setImgData("");
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Remove picture
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <button className="btn btn-sweet mt-3" type="submit">
        Add to menu
      </button>
      <small className="d-block mt-2 opacity-75">Without a picture, the emoji is shown on the item card.</small>
    </form>
  );
}
