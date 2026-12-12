import { useStore } from "../context/StoreContext";

export default function Toast() {
  const { toast } = useStore();
  return <div className={"toast-sweet " + (toast ? "show" : "")}>{toast}</div>;
}
