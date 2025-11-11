import React, { useState, useEffect } from 'react';
import { Card, Image, Space, Typography, Select, Modal } from 'antd';
import {
  ApiOutlined, BranchesOutlined, MessageOutlined, RobotOutlined, MailOutlined, SafetyOutlined,
  ArrowRightOutlined, ForkOutlined, CodeOutlined, RetweetOutlined, SyncOutlined, ToolOutlined,
} from '@ant-design/icons';

const AntIconMap = {
  ApiOutlined, BranchesOutlined, MessageOutlined, RobotOutlined, MailOutlined, SafetyOutlined,
  ArrowRightOutlined, ForkOutlined, CodeOutlined, RetweetOutlined, SyncOutlined, ToolOutlined
};

const images = import.meta.glob('../assets/wficons/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

import controlConfig from '../config/controls.json';
import workflowConfig from '../config/workflow.json';

const { Text } = Typography;
const { Option } = Select;

const getColorByType = (type) => {
  const colors = {
    'api': '#3b82f6', 'condition': '#f59e0b', 'chat': '#10b981',
    'agent': '#8b5cf6', 'email': '#dc2626', 'guardrails': '#059669',
    'response': '#0ea5e9', 'router': '#f97316', 'function': '#a855f7',
    'loop': '#06b6d4', 'parallel': '#eab308', 'mcp-tool': '#6b7280',
    'start main': '#22c55e', 'stop main': '#ef4444', 'default': '#6366f1'
  };
  const key = type?.toLowerCase?.();
  return colors[key] || colors.default;
};

const renderIcon = (iconName, type) => {
  const IconComponent = AntIconMap[iconName];
  const color = getColorByType(type);
  if (IconComponent) {
    return (
      <span style={{
        background: `${color}12`,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 8, width: 30, height: 30
      }}>
        <IconComponent style={{ fontSize: 22, color }} />
      </span>
    );
  }
  const imageUrl = images[`../assets/wficons/${iconName}`];
  if (imageUrl) {
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 30, height: 30, background: `${color}12`, borderRadius: 7
      }}>
        <img src={imageUrl} alt={iconName} style={{ width: 20, height: 20 }} />
      </span>
    );
  }
  return null;
};

const RenderCardList = ({ items, dragStart }) => (
  <div style={{ overflowY: 'auto', maxHeight: 600, padding: '0 10px' }}>
    <Space direction="vertical" style={{ width: '100%' }} size="small">
      {items.map((control) => (
        <Card
          key={control.type + control.label}
          size="small"
          draggable
          onDragStart={(e) => dragStart(e, control)}
          hoverable
          style={{
            cursor: 'grab',
            background: '#f6f8fa'
          }}
          bodyStyle={{ padding: '8px 12px' }}
        >
          <Space align="center" size="small">
            {renderIcon(control.icon, control.type)}
            <Text strong>{control.label}</Text>
          </Space>
        </Card>
      ))}
    </Space>
  </div>
);

export default function Palette({
  refreshProjectsSignal,
  hasNodes,
  onClearCanvas,
  onProjectSelect,
  selectedProjectId
}) {
  const [selectedList, setSelectedList] = useState('');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch('http://192.168.0.43:8038/aistudio/api/workflows?is_active=true&skip=0&limit=100', {
      headers: {
        accept: 'application/json',
        'X-API-Key': 'CAN@123',
      },
    })
      .then(res => res.json())
      .then(data => {
        setProjects(data.workflows || []);
        setLoading(false);
      })
      .catch(err => {
        setLoading(false);
        Modal.error({
          title: 'Failed to load projects',
          content: err.message,
        });
      });
  }, [refreshProjectsSignal]);

  const handleProjectChange = value => {
    onProjectSelect?.(value);
  };

  const dragStart = (e, control) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify(control));
    e.dataTransfer.effectAllowed = 'move';
  };

  const workflowList = controlConfig?.controls || [];
  const aiControlList = workflowConfig?.workflow || [];

  const handleSelectChange = value => {
    if (hasNodes && value !== selectedList) {
      Modal.confirm({
        title: 'Switch Project Type',
        content: 'You have nodes on the canvas. Clear the canvas and switch?',
        okText: 'Yes',
        cancelText: 'No',
        onOk: () => {
          onClearCanvas && onClearCanvas();
          setSelectedList(value || '');
        }
      });
      return;
    }
    setSelectedList(value || '');
  };

  return (
    <div style={{
      width: '220px',
      background: '#f5f5f5',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '15px', flexShrink: 0 }}>
        <Image src="/logo.png" alt="Logo" preview={false} style={{ maxWidth: '150px' }} />
      </div>
      <div style={{ padding: '0 10px', marginBottom: 10 }}>
        <Select
          showSearch
          placeholder="Select a project"
          optionFilterProp="children"
          loading={loading}
          value={selectedProjectId}
          onChange={handleProjectChange}
          style={{ width: '100%', marginBottom: 10 }}
          allowClear
        >
          {projects.map(project => (
            <Option key={project.id} value={project.id}>
              {project.name}
            </Option>
          ))}
        </Select>
        
      </div>
      <div style={{ padding: '0 10px', marginBottom: 10 }}>
        <Select
          value={selectedList || undefined}
          style={{ width: '100%' }}
          onChange={handleSelectChange}
          placeholder="Please choose list"
        >
          <Option value="">Select Project Type</Option>
          <Option value="workflow">Workflow</Option>
          <Option value="ai-controls">AI Controls Blocks</Option>
        </Select>
      </div>
      {selectedList === 'workflow' && <RenderCardList items={workflowList} dragStart={dragStart} />}
      {selectedList === 'ai-controls' && <RenderCardList items={aiControlList} dragStart={dragStart} />}
    </div>
  );
}


