import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Image as ImageIcon, 
  Upload, 
  Download, 
  Save, 
  RotateCw, 
  RotateCcw,
  Type,
  Move,
  Undo,
  Redo,
  Wand2
} from "lucide-react";

export default function ImageEditor() {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const canvasRef = useRef(null);
  const [image, setImage] = useState(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(0);
  const [rotation, setRotation] = useState(0);
  
  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser.organization_id) {
        const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
        if (orgs.length > 0) {
          const org = orgs[0];
          setOrganization(org);
          
          // Check if plan has image editor
          const plans = await base44.entities.PricingPlan.filter({ slug: org.subscription_plan });
          if (plans.length > 0 && plans[0].has_image_editor) {
            setHasAccess(true);
          } else if (org.subscription_plan === 'enterprise') { // Fallback for legacy/hardcoded checks
             setHasAccess(true);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (image && canvasRef.current) {
      renderCanvas();
    }
  }, [image, brightness, contrast, saturation, blur, rotation]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
          // Reset filters
          setBrightness(100);
          setContrast(100);
          setSaturation(100);
          setBlur(0);
          setRotation(0);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to match image
    // For rotation, we might need to swap width/height if 90/270 degrees
    // But for simplicity let's keep canvas size same as image for now and rotate context
    canvas.width = image.width;
    canvas.height = image.height;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;
    
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(image, -image.width / 2, -image.height / 2);
    ctx.restore();
  };

  const handleDownload = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = 'edited-image.png';
      link.href = canvasRef.current.toDataURL();
      link.click();
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!hasAccess) {
    return (
      <div className="p-4 sm:p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
          <ImageIcon className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Image Editor Not Available</h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-md mb-6 px-4">
          The Image Editor feature is not included in your current plan ({organization?.subscription_plan}).
          Please upgrade your plan to access this feature.
        </p>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
          Upgrade Plan
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Image Editor</h1>
          <p className="text-sm sm:text-base text-slate-600">Create and edit visuals for your posts</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
           <label className="cursor-pointer flex-1 sm:flex-none">
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              <Button variant="outline" asChild className="w-full">
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Upload Image</span>
                  <span className="sm:hidden">Upload</span>
                </span>
              </Button>
           </label>
           <Button onClick={handleDownload} disabled={!image} className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-purple-600">
             <Download className="w-4 h-4 mr-2" />
             <span className="hidden sm:inline">Download</span>
             <span className="sm:hidden">Save</span>
           </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 min-h-0">
        <Card className="lg:col-span-3 border-0 shadow-lg bg-slate-50 overflow-hidden flex items-center justify-center relative min-h-[300px] sm:min-h-[400px]">
          {image ? (
            <div className="w-full h-full overflow-auto flex items-center justify-center p-2 sm:p-4">
               <canvas ref={canvasRef} className="max-w-full max-h-full shadow-xl object-contain" />
            </div>
          ) : (
            <div className="text-center p-6 sm:p-12">
               <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                 <ImageIcon className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300" />
               </div>
               <h3 className="text-lg sm:text-xl font-semibold text-slate-700 mb-2">No Image Selected</h3>
               <p className="text-sm sm:text-base text-slate-500 mb-6">Upload an image to start editing</p>
               <label className="cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700" asChild>
                    <span>Upload Image</span>
                  </Button>
               </label>
            </div>
          )}
        </Card>

        <Card className="border-0 shadow-lg bg-white overflow-y-auto max-h-[400px] lg:max-h-none">
           <CardContent className="p-4 sm:p-6 space-y-6 sm:space-y-8">
              <div>
                <Label className="mb-3 sm:mb-4 block text-sm sm:text-base">Adjustments</Label>
                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Brightness</span>
                        <span>{brightness}%</span>
                      </div>
                      <Slider 
                        value={[brightness]} 
                        onValueChange={([v]) => setBrightness(v)} 
                        min={0} max={200} step={1} 
                      />
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Contrast</span>
                        <span>{contrast}%</span>
                      </div>
                      <Slider 
                        value={[contrast]} 
                        onValueChange={([v]) => setContrast(v)} 
                        min={0} max={200} step={1} 
                      />
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Saturation</span>
                        <span>{saturation}%</span>
                      </div>
                      <Slider 
                        value={[saturation]} 
                        onValueChange={([v]) => setSaturation(v)} 
                        min={0} max={200} step={1} 
                      />
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Blur</span>
                        <span>{blur}px</span>
                      </div>
                      <Slider 
                        value={[blur]} 
                        onValueChange={([v]) => setBlur(v)} 
                        min={0} max={20} step={0.5} 
                      />
                   </div>
                </div>
              </div>

              <div>
                <Label className="mb-3 sm:mb-4 block text-sm sm:text-base">Transform</Label>
                <div className="grid grid-cols-2 gap-2">
                   <Button variant="outline" size="sm" onClick={() => setRotation(r => r - 90)} className="text-xs sm:text-sm">
                     <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" /> -90°
                   </Button>
                   <Button variant="outline" size="sm" onClick={() => setRotation(r => r + 90)} className="text-xs sm:text-sm">
                     <RotateCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" /> +90°
                   </Button>
                </div>
              </div>

              <div className="pt-4 border-t">
                 <Button 
                   variant="secondary" 
                   size="sm"
                   className="w-full text-xs sm:text-sm"
                   onClick={() => {
                     setBrightness(100);
                     setContrast(100);
                     setSaturation(100);
                     setBlur(0);
                     setRotation(0);
                   }}
                 >
                   Reset All
                 </Button>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}