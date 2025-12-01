import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSimpleBezierPath
} from '@xyflow/react';

const CustomEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}) => {
  const [edgePath] = getSimpleBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  const isExternal = data?.type === 'external';

  const labelBaseStyle = {
    position: 'absolute',
    fontSize: 5,
    padding: '2px 4px',
    borderRadius: 4,
    fontFamily: 'Fira Code, monospace',
    pointerEvents: 'none',
    whiteSpace: 'nowrap',
    boxShadow: '0 0 3px rgba(0,255,255,0.4)',
    textShadow: '0 0 2px #000',
    color: '#00e0ff',
    background: '#002f3b'
  };

  const startLabelX = sourceX + (targetX - sourceX) * 0.15;
  const startLabelY = sourceY + (targetY - sourceY) * 0.15;
  const endLabelX = sourceX + (targetX - sourceX) * 0.85;
  const endLabelY = sourceY + (targetY - sourceY) * 0.85;

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={{
          type: 'arrowclosed',
          color: '#00e0ff',
        }}
        style={{
          stroke: '#00e0ff',
          strokeWidth: 1.25,
          strokeDasharray: isExternal ? '4 3' : '0',
          opacity: 0.9,
        }}
      />
      <EdgeLabelRenderer>
        {data?.action && (
          <div
            style={{
              ...labelBaseStyle,
              transform: `translate(-50%, -50%) translate(${startLabelX}px, ${startLabelY}px)`
            }}
          >
            {data.action}
          </div>
        )}
        {data?.hypothesis && (
          <div
            style={{
              ...labelBaseStyle,
              transform: `translate(-50%, -50%) translate(${endLabelX}px, ${endLabelY}px)`
            }}
          >
            {data.hypothesis}
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
};

export default CustomEdge;
