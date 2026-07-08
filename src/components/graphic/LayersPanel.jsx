import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Type, Image as ImageIcon, Layers, Shapes, BarChart3, Trash2, X } from "lucide-react";

export default function LayersPanel({
  canvasElements, setCanvasElements,
  selectedElement, setSelectedElement,
  canvasBackground, setCanvasBackground,
  canvasWidth,
  deleteElement, moveElementUp, moveElementDown,
}) {
  return (
    <div className="space-y-4 mt-4">
      <div>
        <Label>Background</Label>
        <Input
          type="color"
          value={canvasBackground}
          onChange={(e) => setCanvasBackground(e.target.value)}
          className="h-12 cursor-pointer mt-2"
        />
      </div>

      {selectedElement !== null && canvasElements[selectedElement] && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-blue-900 font-semibold">Selected Element</Label>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setSelectedElement(null)}>
                Deselect
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => deleteElement(selectedElement)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {(canvasElements[selectedElement].type === 'shape' || canvasElements[selectedElement].type === 'image' ||
            canvasElements[selectedElement].type === 'frame' || canvasElements[selectedElement].type === 'grid' ||
            canvasElements[selectedElement].type === 'chart') && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Width</Label>
                  <Input
                    type="number"
                    value={Math.round(canvasElements[selectedElement].width)}
                    onChange={(e) => {
                      const newElements = [...canvasElements];
                      newElements[selectedElement].width = parseInt(e.target.value) || 0;
                      setCanvasElements(newElements);
                    }}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Height</Label>
                  <Input
                    type="number"
                    value={Math.round(canvasElements[selectedElement].height)}
                    onChange={(e) => {
                      const newElements = [...canvasElements];
                      newElements[selectedElement].height = parseInt(e.target.value) || 0;
                      setCanvasElements(newElements);
                    }}
                    className="h-8"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">X Position</Label>
                  <Input
                    type="number"
                    value={Math.round(canvasElements[selectedElement].x)}
                    onChange={(e) => {
                      const newElements = [...canvasElements];
                      newElements[selectedElement].x = parseInt(e.target.value) || 0;
                      setCanvasElements(newElements);
                    }}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Y Position</Label>
                  <Input
                    type="number"
                    value={Math.round(canvasElements[selectedElement].y)}
                    onChange={(e) => {
                      const newElements = [...canvasElements];
                      newElements[selectedElement].y = parseInt(e.target.value) || 0;
                      setCanvasElements(newElements);
                    }}
                    className="h-8"
                  />
                </div>
              </div>
            </>
          )}

          {canvasElements[selectedElement].type === 'text' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">X Position</Label>
                <Input
                  type="number"
                  value={Math.round(canvasElements[selectedElement].x || canvasWidth / 2)}
                  onChange={(e) => {
                    const newElements = [...canvasElements];
                    newElements[selectedElement].x = parseInt(e.target.value) || 0;
                    setCanvasElements(newElements);
                  }}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Y Position</Label>
                <Input
                  type="number"
                  value={Math.round(canvasElements[selectedElement].y)}
                  onChange={(e) => {
                    const newElements = [...canvasElements];
                    newElements[selectedElement].y = parseInt(e.target.value) || 0;
                    setCanvasElements(newElements);
                  }}
                  className="h-8"
                />
              </div>
            </div>
          )}

          {canvasElements[selectedElement].type === 'shape' && (
            <div>
              <Label className="text-xs">Opacity: {canvasElements[selectedElement].opacity}%</Label>
              <Slider
                value={[canvasElements[selectedElement].opacity]}
                onValueChange={([value]) => {
                  const newElements = [...canvasElements];
                  newElements[selectedElement].opacity = value;
                  setCanvasElements(newElements);
                }}
                min={0} max={100} step={5}
                className="mt-2"
              />
            </div>
          )}

          {(canvasElements[selectedElement].type === 'shape' || canvasElements[selectedElement].type === 'text') && (
            <div>
              <Label className="text-xs">Color</Label>
              <Input
                type="color"
                value={canvasElements[selectedElement].color}
                onChange={(e) => {
                  const newElements = [...canvasElements];
                  newElements[selectedElement].color = e.target.value;
                  setCanvasElements(newElements);
                }}
                className="h-10 cursor-pointer mt-1"
              />
            </div>
          )}
        </div>
      )}

      <div>
        <Label className="mb-2 block">Elements ({canvasElements.length})</Label>
        {canvasElements.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">No elements yet</p>
        ) : (
          <div className="space-y-2">
            {canvasElements.map((element, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg border-2 cursor-pointer ${
                  selectedElement === index ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50'
                }`}
                onClick={() => setSelectedElement(index)}
              >
                <div className="flex items-center gap-2">
                  {element.type === 'text' ? <Type className="w-4 h-4" /> :
                   element.type === 'image' ? <ImageIcon className="w-4 h-4" /> :
                   element.type === 'frame' ? <ImageIcon className="w-4 h-4" /> :
                   element.type === 'grid' ? <Layers className="w-4 h-4" /> :
                   element.type === 'chart' ? <BarChart3 className="w-4 h-4" /> :
                   <Shapes className="w-4 h-4" />}
                  <span className="text-sm font-medium truncate max-w-[100px]">
                    {element.type === 'text' ? element.text :
                     element.type === 'image' ? 'Image' :
                     element.type === 'frame' ? 'Frame' :
                     element.type === 'grid' ? 'Grid' :
                     element.type === 'chart' ? element.chartType + ' Chart' :
                     element.shape}
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7"
                    onClick={(e) => { e.stopPropagation(); moveElementUp(index); }}>↑</Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7"
                    onClick={(e) => { e.stopPropagation(); moveElementDown(index); }}>↓</Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600"
                    onClick={(e) => { e.stopPropagation(); deleteElement(index); }}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={() => {
          setCanvasElements([]);
          setCanvasBackground('#ffffff');
          setSelectedElement(null);
        }}
      >
        Clear All
      </Button>
    </div>
  );
}