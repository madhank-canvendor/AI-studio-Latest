// import React from 'react';
// import { Handle, Position } from 'react-flow-renderer';
// import {
//   ApiOutlined,
//   BranchesOutlined,
//   MessageOutlined,
//   RobotOutlined,
//   MailOutlined,
//   SafetyOutlined,
//   ArrowRightOutlined,
//   ForkOutlined,
//   CodeOutlined,
//   RetweetOutlined,
//   SyncOutlined,
//   ToolOutlined
// } from '@ant-design/icons';

// // Same icon map as in Palette
// const AntIconMap = {
//   ApiOutlined,
//   BranchesOutlined,
//   MessageOutlined,
//   RobotOutlined,
//   MailOutlined,
//   SafetyOutlined,
//   ArrowRightOutlined,
//   ForkOutlined,
//   CodeOutlined,
//   RetweetOutlined,
//   SyncOutlined,
//   ToolOutlined,
// };

// export default function IconNode({ data }) {
//   const IconComponent = AntIconMap[data.icon] || null;

//   return (
//     <div
//       style={{
//         padding: '12px 16px',
//         background: '#fff',
//         borderRadius: '12px',
//         boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
//         border: '2px solid #e2e8f0',
//         minWidth: '140px',
//         textAlign: 'center',
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         gap: '8px',
//       }}
//     >
//       <Handle type="target" position={Position.Left} style={{ background: '#6366f1' }} />

//       {IconComponent ? (
//         <IconComponent style={{ fontSize: 32, color: '#6366f1' }} />
//       ) : (
//         <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: '6px' }} />
//       )}

//       <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
//         {data.label}
//       </div>

//       <Handle type="source" position={Position.Right} style={{ background: '#6366f1' }} />
//     </div>
//   );
// }

import React from 'react';
import { Handle, Position } from 'react-flow-renderer';
import {
  ApiOutlined, BranchesOutlined, MessageOutlined, RobotOutlined, MailOutlined, SafetyOutlined,
  ArrowRightOutlined, ForkOutlined, CodeOutlined, RetweetOutlined, SyncOutlined, ToolOutlined
} from '@ant-design/icons';

// Ant icon map
const AntIconMap = {
  ApiOutlined,
  BranchesOutlined,
  MessageOutlined,
  RobotOutlined,
  MailOutlined,
  SafetyOutlined,
  ArrowRightOutlined,
  ForkOutlined,
  CodeOutlined,
  RetweetOutlined,
  SyncOutlined,
  ToolOutlined,
};

// Images loader
const images = import.meta.glob('../assets/wficons/*.png', {
  eager: true,
  query: '?url',
  import: 'default'
});

// Same color map as sidebar
const getColorByType = (type) => {
  const colors = {
    'api': '#3b82f6', 'condition': '#f59e0b', 'chat': '#10b981',
    'agent': '#8b5cf6', 'email': '#dc2626', 'guardrails': '#059669',
    'response': '#0ea5e9', 'router': '#f97316', 'function': '#a855f7',
    'loop': '#06b6d4', 'parallel': '#eab308', 'mcp-tool': '#6b7280',
    'default': '#6366f1'
  };
  return colors[type] || colors.default;
};

export default function IconNode({ data }) {
  const { icon, type, label } = data;
  const color = getColorByType(type);
  const IconComponent = AntIconMap[icon];
  const imageUrl = images[`../assets/wficons/${icon}`];

  return (
    <div
      style={{
        padding: '12px 16px',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        border: `2px solid ${color}`,
        minWidth: '140px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px'
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: color }} />

      {IconComponent ? (
        <span
          style={{
            background: `${color}12`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            width: 40,
            height: 40,
            marginBottom: 2
          }}
        >
          <IconComponent style={{ fontSize: 28, color }} />
        </span>
      ) : imageUrl ? (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            background: `${color}12`,
            borderRadius: 7,
            marginBottom: 2
          }}
        >
          <img src={imageUrl} alt={icon} style={{ width: 24, height: 24 }} />
        </span>
      ) : (
        <div style={{ width: 32, height: 32, background: '#f1f5f9', borderRadius: '6px' }} />
      )}

      <div style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
        {label}
      </div>

      <Handle type="source" position={Position.Right} style={{ background: color }} />
    </div>
  );
}
