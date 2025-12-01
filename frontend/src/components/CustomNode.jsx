import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { useTheme } from '@mui/material/styles';

const CustomNode = ({ data }) => {
    const theme = useTheme();
    const [isHovered, setIsHovered] = useState(false);

    const isHighlighted = data.highlighted;
    const isExternal = data.original === null;

    const borderColor = isHighlighted
        ? '#00e0ff'
        : isExternal
            ? 'rgba(0, 255, 255, 0.4)'
            : 'rgba(0, 255, 0, 0.25)';

    const backgroundColor = isHighlighted
        ? '#e0f7fa'
        : isExternal
            ? 'rgba(0, 255, 255, 0.08)'
            : theme.palette.mode === 'dark'
                ? 'linear-gradient(145deg, #1c1c1c, #111)'
                : '#f5f5f5';

    const boxShadow = isHighlighted
        ? '0 0 8px #00e0ffaa'
        : isHovered
            ? `0 0 8px ${borderColor}`
            : `0 0 3px ${borderColor}`;

    return (
        <div
            style={{
                position: 'relative',
                border: `1px ${isExternal ? 'dashed' : 'solid'} ${borderColor}`,
                background: backgroundColor,
                color: theme.palette.text.primary,
                fontFamily: theme.typography.fontFamily,
                padding: '8px 12px',
                borderRadius: '6px',
                minWidth: '100px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 500,
                boxShadow,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                transform: isHovered ? 'scale(1.01)' : 'scale(1)',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            title={data.label}
        >
            <Handle
                type="target"
                position={Position.Left}
                style={{ border: `1px solid ${borderColor}` }}
            />
            <div>{data.label}</div>
            <Handle
                type="source"
                position={Position.Right}
                style={{ border: `1px solid ${borderColor}` }}
            />
        </div>
    );
};

export default CustomNode;
