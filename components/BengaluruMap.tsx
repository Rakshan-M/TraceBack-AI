"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CivicIssue } from "@/lib/types";

interface BengaluruMapProps {
  issues: CivicIssue[];
  selectedId: string | null;
  onSelectIssue: (id: string) => void;
  onPickLocation?: (lat: number, lng: number) => void;
  userCoords?: { lat: number; lng: number };
  isDark: boolean;
  heightClass?: string;
}

function getCategoryGlyph(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("road") || c.includes("pothole")) return "🛣️";
  if (c.includes("garbage") || c.includes("waste") || c.includes("blackspot"))
    return "🗑️";
  if (c.includes("water") || c.includes("bwssb") || c.includes("pipe"))
    return "💧";
  if (c.includes("light") || c.includes("bescom") || c.includes("power"))
    return "💡";
  if (c.includes("drain") || c.includes("flood")) return "🌊";
  if (c.includes("traffic") || c.includes("signal")) return "🚦";
  return "⚠️";
}

export default function BengaluruMap({
  issues,
  selectedId,
  onSelectIssue,
  onPickLocation,
  userCoords = { lat: 12.9141, lng: 77.484 },
  isDark,
  heightClass = "h-[420px]",
}: BengaluruMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.95, 77.63],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (onPickLocation) {
        onPickLocation(
          Number(e.latlng.lat.toFixed(4)),
          Number(e.latlng.lng.toFixed(4))
        );
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, [onPickLocation]);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Silent pulsing green dot + dim green halo for user location
    const pulseDotIcon = L.divIcon({
      className: "traceback-user-pulse",
      html: `
        <style>
          @keyframes blrSilentPulse {
            0% { transform: translate(-50%, -50%) scale(0.75); opacity: 0.7; }
            70% { transform: translate(-50%, -50%) scale(1.85); opacity: 0.08; }
            100% { transform: translate(-50%, -50%) scale(1.85); opacity: 0; }
          }
        </style>
        <div style="position:relative;width:0;height:0;">
          <div style="
            position:absolute;
            width:34px;
            height:34px;
            border-radius:9999px;
            background:rgba(34,197,94,0.22);
            border:1px solid rgba(34,197,94,0.45);
            animation:blrSilentPulse 2.2s infinite ease-out;
          "></div>
          <div style="
            position:absolute;
            width:12px;
            height:12px;
            border-radius:9999px;
            background:#22c55e;
            border:2px solid #ffffff;
            box-shadow:0 0 8px rgba(34,197,94,0.85);
            transform:translate(-50%,-50%);
          "></div>
        </div>
      `,
      iconSize: [0, 0],
    });
    L.marker([userCoords.lat, userCoords.lng], {
      icon: pulseDotIcon,
      interactive: false,
    }).addTo(group);

    issues.forEach((issue) => {
      const isRed = issue.status !== "Resolved" && issue.reportCount >= 5;
      const isSelected = issue.id === selectedId;
      const glyph = getCategoryGlyph(issue.category);

      // Outer red intensity radius scales with ping/report count
      if (isRed) {
        const intensityRadius = Math.min(1500, 320 + issue.reportCount * 14);
        L.circle([issue.lat, issue.lng], {
          radius: intensityRadius,
          color: "#e11d48",
          fillColor: "#f43f5e",
          fillOpacity: isSelected ? 0.26 : 0.14,
          weight: isSelected ? 2.5 : 1.5,
        }).addTo(group);
      }

      const bgColor =
        issue.status === "Resolved"
          ? "#10b981"
          : isRed
          ? "#e11d48"
          : "#2563eb";

      const icon = L.divIcon({
        className: "traceback-cat-marker",
        html: `<div style="
          display:flex;
          align-items:center;
          justify-content:center;
          width:${isSelected ? "38px" : "32px"};
          height:${isSelected ? "38px" : "32px"};
          border-radius:9999px;
          background:${bgColor};
          border:2.5px solid ${
            isSelected ? "#ffffff" : "rgba(255,255,255,0.85)"
          };
          box-shadow:0 6px 16px rgba(0,0,0,0.35);
          font-size:${isSelected ? "17px" : "14px"};
          line-height:1;
          transform:translate(-50%,-50%);
        ">${glyph}</div>`,
        iconSize: [0, 0],
      });

      const marker = L.marker([issue.lat, issue.lng], { icon });
      marker.bindTooltip(
        `<strong>${glyph} ${issue.id}</strong>: ${issue.title} (${issue.reportCount} pings)`,
        { direction: "top" }
      );
      marker.on("click", () => onSelectIssue(issue.id));
      marker.addTo(group);
    });
  }, [issues, selectedId, onSelectIssue, userCoords, isDark]);

  return (
    <div
      className={`w-full ${heightClass} rounded-3xl overflow-hidden border ${
        isDark ? "border-white/15 bg-slate-950" : "border-slate-300 bg-white"
      } shadow-lg`}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
