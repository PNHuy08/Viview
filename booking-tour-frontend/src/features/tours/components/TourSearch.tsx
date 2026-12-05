"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Search } from "lucide-react";

export default function TourSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get("keyword") ?? "");
  const [placeId, setPlaceId] = useState(searchParams.get("placeId") ?? "");
  const [departureDate, setDepartureDate] = useState(searchParams.get("departureDate") ?? "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams();
    if (keyword) query.set("keyword", keyword);
    if (placeId) query.set("placeId", placeId);
    if (departureDate) query.set("departureDate", departureDate);
    if (categoryId) query.set("categoryId", categoryId);
    if (minPrice) query.set("minPrice", minPrice);
    if (maxPrice) query.set("maxPrice", maxPrice);
    router.push(`/tours${query.size ? `?${query.toString()}` : ""}`);
  }

  return (
    <form className="search-panel" onSubmit={submit}>
      <div className="field search-wide">
        <label htmlFor="tour-keyword">Tìm tour</label>
        <input
          id="tour-keyword"
          className="input"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Tên tour hoặc từ khóa"
        />
      </div>
      <div className="field">
        <label htmlFor="tour-place">Place ID</label>
        <input id="tour-place" className="input" inputMode="numeric" value={placeId} onChange={(event) => setPlaceId(event.target.value)} placeholder="VD: 1" />
      </div>
      <div className="field">
        <label htmlFor="tour-category">Category ID</label>
        <input id="tour-category" className="input" inputMode="numeric" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} placeholder="VD: 2" />
      </div>
      <div className="field">
        <label htmlFor="tour-date">Ngày khởi hành</label>
        <input id="tour-date" className="input" type="date" value={departureDate} onChange={(event) => setDepartureDate(event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="tour-min-price">Giá từ</label>
        <input id="tour-min-price" className="input" inputMode="numeric" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="0" />
      </div>
      <div className="field">
        <label htmlFor="tour-max-price">Giá đến</label>
        <input id="tour-max-price" className="input" inputMode="numeric" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="5000000" />
      </div>
      <button className="btn btn-primary search-submit" type="submit">
        <Search size={17} />
        Tìm
      </button>
    </form>
  );
}
