import { motion, AnimatePresence } from 'framer-motion';
import InnerImageZoom from 'react-inner-image-zoom';
import 'react-inner-image-zoom/lib/styles.min.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Safely encode paths for URLs
const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  let formattedPath = path.startsWith('/') ? path : `/${path}`;
  try {
    return encodeURI(formattedPath);
  } catch {
    return formattedPath.replace(/ /g, '%20');
  }
};

export default function ProductGallery({ images = [], activeImage, setActiveImage }) {
  const activeIndex = images.findIndex((img) => img === activeImage);
  const safeIndex = activeIndex >= 0 ? activeIndex : 0;

  if (!images.length) {
    return <div className="w-full bg-[#EBE4D8] aspect-[3/4] rounded-3xl" />;
  }

  const handlePrev = () => {
    const prevIdx = safeIndex === 0 ? images.length - 1 : safeIndex - 1;
    setActiveImage(images[prevIdx]);
  };

  const handleNext = () => {
    const nextIdx = safeIndex === images.length - 1 ? 0 : safeIndex + 1;
    setActiveImage(images[nextIdx]);
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-6 w-full items-start">
      
      {images.length > 1 && (
        <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible hide-scrollbar w-full lg:w-20 shrink-0 lg:sticky lg:top-24">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(img)}
              className={`relative w-16 lg:w-full aspect-[3/4] shrink-0 bg-[#EBE4D8] overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                i === safeIndex 
                  ? 'border-[#1A1715] opacity-100 shadow-md scale-105' 
                  : 'border-transparent opacity-50 hover:opacity-100'
              }`}
            >
              <img 
                src={getImageUrl(img)} 
                alt={`Thumbnail ${i + 1}`} 
                className="w-full h-full object-cover" 
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Image Container */}
      <div className="relative flex-1 w-full bg-[#EBE4D8] overflow-hidden rounded-3xl shadow-xl p-4 sm:p-8 group">
        
        {/* Slide Arrows */}
        {images.length > 1 && (
          <>
            <button 
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white hover:scale-110 text-[#1A1715] transition-all shadow-md opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white hover:scale-110 text-[#1A1715] transition-all shadow-md opacity-0 group-hover:opacity-100"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeImage}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full h-auto flex items-center justify-center min-h-[400px] max-h-[85vh]"
          >
            <InnerImageZoom
              src={getImageUrl(activeImage)}
              zoomSrc={getImageUrl(activeImage)}
              zoomType="hover"
              zoomScale={1.8}
              moveType="pan"
              fadeDuration={150}
              hideHint={true}
              className="w-full h-auto"
              imgAttributes={{ 
                className: "w-full h-auto max-h-[80vh] object-contain drop-shadow-2xl", 
                loading: "eager" 
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}