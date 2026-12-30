"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type Konva from "konva";
import {
  Image as KonvaImage,
  Layer,
  Rect,
  Stage,
  Text,
  Transformer,
} from "react-konva";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";
import {
  EDITOR_CANVAS_SIZE,
  type DesignLayer,
  type ImageLayer,
  type TextLayer,
} from "@/features/editor/types";
import { useEditorStore } from "@/stores/editor-store";
import type { PrintAreaBounds } from "@/types";

interface EditorCanvasProps {
  printArea: PrintAreaBounds;
  stageRef?: RefObject<Konva.Stage | null>;
  mockupContainerRef?: RefObject<HTMLDivElement | null>;
}

interface TextNodeProps {
  layer: TextLayer;
  isSelected: boolean;
  onSelect: () => void;
  onRegisterRef: (id: string, node: Konva.Node | null) => void;
  onChange: (patch: Partial<DesignLayer>) => void;
}

function EditableTextNode({
  layer,
  isSelected,
  onSelect,
  onRegisterRef,
  onChange,
}: TextNodeProps) {
  return (
    <Text
      ref={(node) => onRegisterRef(layer.id, node)}
      text={layer.text}
      x={layer.x}
      y={layer.y}
      fontSize={layer.fontSize}
      fontFamily={layer.fontFamily}
      fill={layer.fill}
      rotation={layer.rotation}
      scaleX={layer.scaleX}
      scaleY={layer.scaleY}
      opacity={layer.opacity}
      visible={layer.visible}
      draggable={!layer.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          rotation: Math.round(node.rotation()),
          scaleX: Number(node.scaleX().toFixed(2)),
          scaleY: Number(node.scaleY().toFixed(2)),
        });
      }}
      shadowColor={isSelected ? "rgba(0,0,0,0.12)" : undefined}
      shadowBlur={isSelected ? 4 : 0}
    />
  );
}

interface ImageNodeProps {
  layer: ImageLayer;
  onSelect: () => void;
  onRegisterRef: (id: string, node: Konva.Node | null) => void;
  onChange: (patch: Partial<DesignLayer>) => void;
}

function EditableImageNode({
  layer,
  onSelect,
  onRegisterRef,
  onChange,
}: ImageNodeProps) {
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let active = true;
    const img = new window.Image();
    if (!layer.src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (active) setImageEl(img);
    };
    img.src = layer.src;
    return () => {
      active = false;
    };
  }, [layer.src]);

  if (!imageEl) {
    return null;
  }

  return (
    <KonvaImage
      ref={(node) => onRegisterRef(layer.id, node)}
      image={imageEl}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      rotation={layer.rotation}
      scaleX={layer.scaleX}
      scaleY={layer.scaleY}
      opacity={layer.opacity}
      visible={layer.visible}
      draggable={!layer.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          rotation: Math.round(node.rotation()),
          scaleX: Number(node.scaleX().toFixed(2)),
          scaleY: Number(node.scaleY().toFixed(2)),
        });
      }}
    />
  );
}

export function EditorCanvas({
  printArea,
  stageRef,
  mockupContainerRef,
}: EditorCanvasProps) {
  const categorySlug = useEditorStore((s) => s.categorySlug);
  const colorHex = useEditorStore((s) => s.colorHex);
  const activeSide = useEditorStore((s) => s.activeSide);
  const layers = useEditorStore((s) => s.layers[s.activeSide]);
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId);
  const selectLayer = useEditorStore((s) => s.selectLayer);
  const updateLayer = useEditorStore((s) => s.updateLayer);

  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Map<string, Konva.Node>>(new Map());

  const registerNodeRef = (id: string, node: Konva.Node | null) => {
    if (node) {
      nodeRefs.current.set(id, node);
    } else {
      nodeRefs.current.delete(id);
    }
  };

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;

    const selectedLayer = layers.find((l) => l.id === selectedLayerId);
    const selectedNode =
      selectedLayer && selectedLayer.visible && !selectedLayer.locked
        ? nodeRefs.current.get(selectedLayer.id)
        : null;

    if (selectedNode) {
      tr.nodes([selectedNode]);
    } else {
      tr.nodes([]);
    }
    tr.getLayer()?.batchDraw();
  }, [selectedLayerId, layers, activeSide]);

  const guideX = printArea.x * EDITOR_CANVAS_SIZE;
  const guideY = printArea.y * EDITOR_CANVAS_SIZE;
  const guideW = printArea.width * EDITOR_CANVAS_SIZE;
  const guideH = printArea.height * EDITOR_CANVAS_SIZE;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[500px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 shadow-inner">
      {/* Latar Mockup Produk */}
      <div
        ref={mockupContainerRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center p-4"
      >
        <ProductSvgMockup
          categorySlug={categorySlug}
          colorHex={colorHex}
          side={activeSide}
          className="h-full w-full"
        />
      </div>

      {/* Canvas Konva */}
      <div className="relative z-10 h-full w-full">
        <Stage
          ref={stageRef}
          width={EDITOR_CANVAS_SIZE}
          height={EDITOR_CANVAS_SIZE}
          className="h-full w-full [&_canvas]:!h-full [&_canvas]:!w-full [&>div]:!h-full [&>div]:!w-full"
          onMouseDown={(e) => {
            if (e.target === e.target.getStage()) {
              selectLayer(null);
            }
          }}
          onTouchStart={(e) => {
            if (e.target === e.target.getStage()) {
              selectLayer(null);
            }
          }}
        >
          <Layer>
            {/* Panduan Area Cetak */}
            <Rect
              name="print-area-guide"
              x={guideX}
              y={guideY}
              width={guideW}
              height={guideH}
              stroke="#71717a"
              strokeWidth={1}
              dash={[6, 4]}
              listening={false}
            />

            {layers.map((layer) => {
              if (layer.type === "text") {
                return (
                  <EditableTextNode
                    key={layer.id}
                    layer={layer}
                    isSelected={layer.id === selectedLayerId}
                    onSelect={() => selectLayer(layer.id)}
                    onRegisterRef={registerNodeRef}
                    onChange={(patch) => updateLayer(layer.id, patch)}
                  />
                );
              }
              return (
                <EditableImageNode
                  key={layer.id}
                  layer={layer}
                  onSelect={() => selectLayer(layer.id)}
                  onRegisterRef={registerNodeRef}
                  onChange={(patch) => updateLayer(layer.id, patch)}
                />
              );
            })}

            <Transformer
              ref={transformerRef}
              rotateEnabled={true}
              keepRatio={false}
              boundBoxFunc={(oldBox, newBox) => {
                if (newBox.width < 20 || newBox.height < 20) {
                  return oldBox;
                }
                return newBox;
              }}
            />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
