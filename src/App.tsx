// App: component แม่ เก็บข้อมูลและส่งลงไปให้ลูก
//
// CP1 หน้าจอนิ่ง (ยังไม่มี state)
//   - const items = loadItems();
//   - ใส่ <EquipmentList items={items} />
//   - แสดงบรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" นับที่ว่างด้วย listAvailable(items)
//
import { useEffect, useState } from "react";
import { AddForm } from "./components/AddForm";
import { EquipmentList } from "./components/EquipmentList";
import { loadItems, saveItems } from "./data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  MAX_BORROW,
  removeItem,
  returnItem,
} from "./domain/borrowRules";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import type { Equipment } from "./types";

// CP2 ยืม คืน ลบ
//   - เปลี่ยน items เป็น useState<Equipment[]>(loadItems)
//   - เขียน handleBorrow, handleReturn, handleRemove
//     แต่ละตัว: เรียกกฎจาก borrowRules.ts ได้ array ใหม่ → setItems → saveItems
//   - ส่งฟังก์ชันลงไปทาง props: onBorrow, onReturn, onRemove
//
// CP3 ฟอร์มและข้อความ error
//   - เพิ่ม state message แล้วแสดงด้วย <p role="alert"> เมื่อมีข้อความ
//   - เขียน handleAdd ส่งให้ <AddForm> คืน true เมื่อเพิ่มสำเร็จ
//   - ครอบด้วย try/catch คำนวณค่าใหม่ให้เสร็จก่อน แล้วค่อย set
//
// CP4 ชื่อแท็บ และซ่อนฟอร์ม
//   1. useEffect ตั้ง document.title เป็น "ว่าง 2 ชิ้น" ตามจำนวนที่ว่าง
//   2. เพิ่ม state open (เริ่มที่ true) กับปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม"
//      แล้วแสดงฟอร์มด้วย {open && <AddForm ... />}
//   3. หลังเรียนช่วง F: ย้าย useEffect จากข้อ 1 ไปไว้ที่ src/hooks/useDocumentTitle.ts

// ผู้ยืมของแอปนี้ ลบ // ข้างหน้าเมื่อเริ่ม CP2
const USER_ID = "ก้อง";

export default function App() {
  const [items, setItems] = useState<Equipment[]>(loadItems);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const availableCount = listAvailable(items).length;
  const borrowedByUserCount = items.filter((item) => item.borrowedBy === USER_ID).length;
  const filteredItems = items.filter((item) =>
    item.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );

  useDocumentTitle(`ว่าง ${availableCount} ชิ้น`);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function updateItems(next: Equipment[]) {
    saveItems(next);
    setItems(next);
  }

  function handleBorrow(id: number) {
    try {
      const next = borrowItem(items, id, USER_ID);
      updateItems(next);
      setMessage("");
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setMessage(error.message);
    }
  }

  function handleReturn(id: number) {
    try {
      const next = returnItem(items, id);
      updateItems(next);
      setMessage("");
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setMessage(error.message);
    }
  }

  function handleRemove(id: number) {
    try {
      const next = removeItem(items, id);
      updateItems(next);
      setMessage("");
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setMessage(error.message);
    }
  }

  function handleAdd(name: string): boolean {
    try {
      const next = addItem(items, name);
      updateItems(next);
      setMessage("");
      return true;
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setMessage(error.message);
      return false;
    }
  }

  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>
      <button type="button" onClick={() => setOpen(!open)}>
        {open ? "ซ่อนฟอร์ม" : "เปิดฟอร์ม"}
      </button>
      {open && <AddForm onAdd={handleAdd} />}
      <p>
        {USER_ID}ยืมอยู่ {borrowedByUserCount}/{MAX_BORROW} ชิ้น
      </p>
      {message && <p role="alert">{message}</p>}
      <input
        type="search"
        aria-label="ค้นหาอุปกรณ์"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <EquipmentList
        items={filteredItems}
        onBorrow={handleBorrow}
        onReturn={handleReturn}
        onRemove={handleRemove}
      />
      <p>
        มีอุปกรณ์ {items.length} รายการ · ว่าง {availableCount} ชิ้น
      </p>
    </main>
  );
}
