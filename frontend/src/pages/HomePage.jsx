// src/pages/Home.jsx
import React from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
  Divider,
  Stack,
} from '@mui/material';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import TimelineIcon from '@mui/icons-material/Timeline';
import MemoryIcon from '@mui/icons-material/Memory';
import InsightsIcon from '@mui/icons-material/Insights';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import WhyCarousel from '../components/WhyCarousel';




export default function Home() {
  const whyGenFlowFeatures = [
    {
      icon: <TimelineIcon fontSize="large" color="primary" />,
      title: 'Graph-Based Modeling',
      desc: 'Each UI element is a node. Every interaction, an edge. Build visual flows and connect features with logic.',
    },
    {
      icon: <RocketLaunchIcon fontSize="large" color="primary" />,
      title: 'AI-Assisted Test Design',
      desc: 'LLM-backed engine generates test cases based on flows, minimizing duplicates and maximizing coverage.',
    },
    {
      icon: <TrackChangesIcon fontSize="large" color="primary" />,
      title: 'State & Change Tracking',
      desc: 'Track added/removed components and features over time — understand what changed and how it affects quality.',
    },
  ];

  const howItWorksSteps = [
    {
      icon: <AccountTreeIcon fontSize="large" color="primary" />,
      label: 'Step 1',
      title: 'Graph Construct',
      desc: 'List and connect UI elements as nodes and edges. Define how your app visually behaves.',
    },
    {
      icon: <MemoryIcon fontSize="large" color="primary" />,
      label: 'Step 2',
      title: 'GenAI Engine',
      desc: 'Feed the graph to GenFlow. Let AI generate optimized, scalable test cases in real-time.',
    },
    {
      icon: <InsightsIcon fontSize="large" color="primary" />,
      label: 'Step 3',
      title: 'Live Tracking',
      desc: 'Monitor automation status, test execution, feature additions or removals. Stay in sync always.',
    },
  ];

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
        color: 'text.primary',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      {/* Hero Section */}
      <Box
        sx={{
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          px: 3,
          textAlign: 'center',
          backgroundColor: 'background.default',
          color: 'primary.main',
        }}
      >
        <Typography
          variant="h3"
          sx={{
            fontWeight: 'bold',
            fontFamily: 'Fira Code, monospace',
            mb: 2,
            animation: 'typing 3s steps(40, end), blink 0.7s step-end infinite',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            borderRight: '2px solid #00ff00',
            width: ['90%', '40ch'],
          }}
        >
          GenFlow = GenAI + Your Application Flow
        </Typography>

        <Typography
          variant="subtitle1"
          sx={{
            color: 'text.secondary',
            fontFamily: 'Fira Code, monospace',
            maxWidth: 720,
            mt: 3,
            fontSize: ['1rem', '1.1rem'],
          }}
        >
          Transform how you test — auto-generate intelligent, scalable tests from real user journeys. Visualize app behavior. Track changes. Cut redundancy. Boost confidence.
        </Typography>

        <Button
          variant="outlined"
          size="large"
          href="/flow"
          sx={{
            mt: 5,
            px: 4,
            py: 1.5,
            borderColor: 'primary.main',
            color: 'primary.main',
            fontFamily: 'Fira Code',
            '&:hover': {
              backgroundColor: 'primary.main',
              color: '#000',
            },
          }}
        >
          Launch Flow Visualizer 🚀
        </Button>

        {/* Typing + blinking animation */}
        <style>{`
    @keyframes typing {
      from { width: 0 }
      to { width: 40ch }
    }
    @keyframes blink {
      0%, 100% { border-color: #00ff00; }
      50% { border-color: transparent; }
    }
  `}</style>
      </Box>

      {/* Why GenFlow Section */}
      <Box sx={{ backgroundColor: 'background.paper', py: 10 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" color="primary" gutterBottom textAlign="center">
            Why GenFlow?
          </Typography>
          <Divider sx={{ mb: 6, borderColor: 'primary.main' }} />
          <WhyCarousel features={whyGenFlowFeatures} />
        </Container>
      </Box>;

      {/* How It Works Section */}
      <Box sx={{ backgroundColor: 'background.default', py: 12 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" color="primary" gutterBottom textAlign="center">
            How It Works
          </Typography>
          <Divider sx={{ mb: 6, borderColor: 'primary.main' }} />

          <Stack
            direction="row"
            spacing={4}
            justifyContent="center"
            alignItems="center"
            useFlexGap
            flexWrap="nowrap"
            sx={{ overflowX: 'auto', pb: 4 }}
          >
            {howItWorksSteps.map((step, index) => (
              <React.Fragment key={index}>
                <Paper
                  elevation={3}
                  sx={{
                    p: 4,
                    minWidth: 260,
                    maxWidth: 300,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Box sx={{ mb: 2 }}>{step.icon}</Box>
                  <Typography variant="overline" color="text.secondary" mb={1}>
                    {step.label}
                  </Typography>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.desc}
                  </Typography>
                </Paper>

                {/* Arrow between cards */}
                {index < howItWorksSteps.length - 1 && (
                  <ArrowForwardIcon
                    sx={{
                      fontSize: 30,
                      color: 'primary.main',
                      transform: 'scaleX(1.8)',
                      animation: 'pulseArrow 1.6s infinite ease-in-out',
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </Stack>

          <style>{`
            @keyframes pulseArrow {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
          `}</style>
        </Container>
      </Box>

      {/* Vision + CTA */}
      <Box
        sx={{
          backgroundColor: 'background.default',
          py: 12,
          px: 2,
          textAlign: 'center',
          minHeight: 'calc(100vh - 70px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Container>
          <Typography variant="h4" color="primary" gutterBottom>
            The Vision Behind GenFlow
          </Typography>
          <Typography variant="body1" color="text.secondary" maxWidth="md" mx="auto" mt={4} mb={5}>
            Testing is no longer just about checking steps — it’s about understanding real user journeys. GenFlow bridges that gap using intelligent visual models that drive traceability, scalable test generation, and seamless collaboration.
          </Typography>
          <Typography variant="body1" color="primary" gutterBottom>
            Ready to bring GenFlow into your workflow? - Try it now and start building intelligent, traceable test journeys.
          </Typography>
          <Button variant="contained" color="primary" size="large" href="/flow" sx={{ mt: 6 }}>
            Get Started
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          textAlign: 'center',
          py: 3,
          color: 'text.secondary',
          backgroundColor: 'black',
          width: '100%',
          height: '70px',
          fontFamily: 'Fira Code, monospace',
        }}
      >
        Built with 💚 by Satya — {new Date().getFullYear()}
      </Box>
    </Box>
  );
}
