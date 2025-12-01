import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Paper, Stack, IconButton } from '@mui/material';
import { useKeenSlider } from 'keen-slider/react';
import 'keen-slider/keen-slider.min.css';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

export default function WhyCarousel({ features }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const intervalRef = useRef(null);

  const [sliderRef, slider] = useKeenSlider({
    initial: 0,
    loop: true,
    mode: 'free-snap',
    rubberband: false,
    slides: {
      perView: 3,
      spacing: 16,
      origin: 'center',
    },
    slideChanged(s) {
      const absIndex = s.track.details.abs;
      setCurrentSlide(absIndex % features.length);
    },
  });

  useEffect(() => {
    if (!slider) return;
    intervalRef.current = setInterval(() => {
      slider.current?.next();
    }, 5000);
    return () => clearInterval(intervalRef.current);
  }, [slider]);

  const handleMouseEnter = () => clearInterval(intervalRef.current);
  const handleMouseLeave = () => {
    intervalRef.current = setInterval(() => {
      slider.current?.next();
    }, 5000);
  };

  const getSlideStyle = (index) => {
    const total = features.length;
    let diff = index - currentSlide;
    if (diff < -total / 2) diff += total;
    if (diff > total / 2) diff -= total;

    if (diff === 0) {
      return {
        transform: 'scale(1)',
        opacity: 1,
        zIndex: 10,
      };
    } else if (Math.abs(diff) === 1) {
      return {
        transform: 'scale(0.85)',
        opacity: 0.5,
        marginTop: '40px',
        zIndex: 5,
      };
    } else {
      return {
        transform: 'scale(0.7)',
        opacity: 0,
        pointerEvents: 'none',
        marginTop: '40px',
        zIndex: 0,
      };
    }
  };

  return (
    <Box
      sx={{ position: 'relative', width: '100%', py: 8, overflow: 'visible' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Arrows */}
      <IconButton
        onClick={() => slider.current?.prev()}
        sx={{
          position: 'absolute',
          top: '50%',
          left: -30,
          transform: 'translateY(-50%)',
          zIndex: 20,
          color: 'primary.main',
          backgroundColor: 'white',
          boxShadow: 3,
          '&:hover': { backgroundColor: 'primary.light' },
        }}
      >
        <ArrowBackIosNewIcon />
      </IconButton>

      <IconButton
        onClick={() => slider.current?.next()}
        sx={{
          position: 'absolute',
          top: '50%',
          right: -30,
          transform: 'translateY(-50%)',
          zIndex: 20,
          color: 'primary.main',
          backgroundColor: 'white',
          boxShadow: 3,
          '&:hover': { backgroundColor: 'primary.light' },
        }}
      >
        <ArrowForwardIosIcon />
      </IconButton>

      {/* Carousel */}
      <Box
        ref={sliderRef}
        className="keen-slider"
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'visible',
        }}
      >
        {features.map((feature, i) => (
          <Box
            key={i}
            className="keen-slider__slide"
            sx={{
              display: 'flex',
              justifyContent: 'center',
              flexShrink: 0,
              flex: 1,
              boxSizing: 'border-box',
              transition: 'all 0.5s ease',
              ...getSlideStyle(i),
            }}
          >
            <Paper
              elevation={6}
              sx={{
                height: 320,
                p: 4,
                width: '100%',
                maxWidth: 400,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <Stack spacing={2} alignItems="center">
                {feature.icon}
                <Typography variant="h6" color="primary">
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.desc}
                </Typography>
              </Stack>
            </Paper>
          </Box>
        ))}
      </Box>

      {/* Dots */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 4,
          gap: 1,
        }}
      >
        {features.map((_, idx) => (
          <Box
            key={idx}
            onClick={() => slider.current?.moveToIdx(idx)}
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: currentSlide === idx ? 'primary.main' : 'grey.400',
              cursor: 'pointer',
              transition: 'background-color 0.3s ease',
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
