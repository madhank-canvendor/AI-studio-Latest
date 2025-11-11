import { useState, useEffect } from 'react';
import { Card, Input, Select, Button, Space, Typography, Divider, Tag } from 'antd';
import { Switch, Tooltip } from 'antd';
import {
  PlusOutlined, DeleteOutlined, ApiOutlined, BranchesOutlined, MessageOutlined, RobotOutlined,
  MailOutlined,
  SafetyOutlined,
  ArrowRightOutlined,
  ForkOutlined,
  CodeOutlined,
  InfoCircleOutlined,
  RetweetOutlined,
  SyncOutlined,
  ToolOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

export function PropertyPanel({ selectedNode, onUpdateNode }) {
  const [nodeData, setNodeData] = useState(null);

  useEffect(() => {
    if (selectedNode) {
      setNodeData(selectedNode.data);
    } else {
      setNodeData(null);
    }
  }, [selectedNode]);

  if (!selectedNode || !nodeData) {
    return (
      <div style={{
        padding: '24px',
        paddingBottom:"0px !important",
        width: '20%',
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        height: '100%',
        borderLeft: '1px solid #e2e8f0',
        overflowY: 'auto'
      }}>
        <Card
          style={{
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          }}
          bodyStyle={{ padding: '40px 24px', textAlign: 'center' }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.4 }}>
            ⚙️
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            Select a node to view and edit properties
          </Text>
        </Card>
      </div>
    );
  }

  const handleConfigChange = (field, value) => {
    const updatedData = {
      ...nodeData,
      config: { ...nodeData.config, [field]: value }
    };
    setNodeData(updatedData);
    onUpdateNode(selectedNode.id, updatedData);
  };

  const addQueryParam = () => {
    const updatedParams = [...(nodeData.config?.queryParams || []), { key: '', value: '' }];
    handleConfigChange('queryParams', updatedParams);
  };

  const updateQueryParam = (index, field, value) => {
    const updatedParams = [...nodeData.config.queryParams];
    updatedParams[index][field] = value;
    handleConfigChange('queryParams', updatedParams);
  };

  const deleteQueryParam = (index) => {
    const updatedParams = nodeData.config.queryParams.filter((_, i) => i !== index);
    handleConfigChange('queryParams', updatedParams);
  };

  const addHeader = () => {
    const updatedHeaders = [...(nodeData.config?.headers || []), { key: '', value: '' }];
    handleConfigChange('headers', updatedHeaders);
  };

  const updateHeader = (index, field, value) => {
    const updatedHeaders = [...nodeData.config.headers];
    updatedHeaders[index][field] = value;
    handleConfigChange('headers', updatedHeaders);
  };

  const deleteHeader = (index) => {
    const updatedHeaders = nodeData.config.headers.filter((_, i) => i !== index);
    handleConfigChange('headers', updatedHeaders);
  };

  const getNodeIcon = () => {
    switch (nodeData.type) {
      case 'api': return <ApiOutlined style={{ fontSize: '24px', color: '#3b82f6' }} />;
      case 'condition': return <BranchesOutlined style={{ fontSize: '24px', color: '#f59e0b' }} />;
      case 'chat': return <MessageOutlined style={{ fontSize: '24px', color: '#10b981' }} />;
      case 'agent': return <RobotOutlined style={{ fontSize: '24px', color: '#8b5cf6' }} />; // Green
      case 'email': return <MailOutlined style={{ fontSize: '24px', color: '#dc2626' }} />; // Orange
      case 'guardrails': return <SafetyOutlined style={{ fontSize: '24px', color: '#059669' }} />; // Green
      case 'response': return <ArrowRightOutlined style={{ fontSize: '24px', color: '#0ea5e9' }} />; // Blue
      case 'router': return <ForkOutlined style={{ fontSize: '24px', color: '#f57316' }} />; // Orange
      case 'function': return <CodeOutlined style={{ fontSize: '24px', color: '#a855f7' }} />; // Red
      case 'loop': return <RetweetOutlined style={{ fontSize: '24px', color: '#06b6d4' }} />; // Blue
      case 'parallel': return <SyncOutlined style={{ fontSize: '24px', color: '#eab308' }} />; // Yellow
      case 'mcp-tool': return <ToolOutlined style={{ fontSize: '24px', color: '#6b7280' }} />; // Gray
      default: return null;
    }
  };

  const getNodeColor = () => {
    switch (nodeData.type) {
      case 'api': return '#3b82f6';
      case 'condition': return '#f59e0b';
      case 'chat': return '#10b981';
      default: return '#6366f1';
      case 'agent': return '#8b5cf6'; // Green
      case 'email': return '#dc2626'; // Orange
      case 'guardrails': return '#059669'; // Green
      case 'response': return '#0ea5e9'; // Blue
      case 'router': return '#f57316'; // Orange
      case 'function': return '#a855f7'; // Red
      case 'loop': return '#06b6d4'; // Blue
      case 'parallel': return '#eab308'; // Yellow
      case 'mcp-tool': return '#6b7280'; // Gray
    }
  };

  const renderMCPTOOLProperties = () => {
    // Mock data — replace with real API or config later
    const servers = [
      { value: 'server1', label: 'Server 1' },
      { value: 'server2', label: 'Server 2' },
      { value: 'server3', label: 'Server 3' },
    ];

    const toolsByServer = {
      server1: [
        { value: 'tool1', label: 'Tool 1' },
        { value: 'tool2', label: 'Tool 2' },
      ],
      server2: [
        { value: 'tool3', label: 'Tool 3' },
        { value: 'tool4', label: 'Tool 4' },
      ],
      server3: [
        { value: 'tool5', label: 'Tool 5' },
      ],
    };

    const selectedServer = nodeData.config?.mcpServer || '';
    const selectedTool = nodeData.config?.tool || '';

    const availableTools = toolsByServer[selectedServer] || [];

    return (
      <>
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            MCP Server <span style={{ color: '#ef4444' }}>*</span>
          </Text>
          <Select
            value={selectedServer}
            onChange={(value) => {
              // Reset tool when server changes
              handleConfigChange('mcpServer', value);
              handleConfigChange('tool', '');
            }}
            style={{ width: '100%' }}
            size="large"
            placeholder="Select an MCP server"
          >
            {servers.map((server) => (
              <Select.Option key={server.value} value={server.value}>
                {server.label}
              </Select.Option>
            ))}
          </Select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Tool <span style={{ color: '#ef4444' }}>*</span>
          </Text>
          <Select
            value={selectedTool}
            onChange={(value) => handleConfigChange('tool', value)}
            style={{ width: '100%' }}
            size="large"
            placeholder={selectedServer ? "Select a tool" : "Select server first"}
            disabled={!selectedServer}
          >
            {availableTools.map((tool) => (
              <Select.Option key={tool.value} value={tool.value}>
                {tool.label}
              </Select.Option>
            ))}
          </Select>
        </div>

        {/* Show parameters if tool is selected */}
        {selectedTool && (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            marginTop: '20px'
          }}>
            <Text strong style={{ fontSize: '13px', color: '#475569', marginBottom: '8px', display: 'block' }}>
              Tool Parameters
            </Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Select a tool to configure its parameters.
            </Text>
            {/* 🔜 Later: Render dynamic form based on tool schema */}
          </div>
        )}

        {!selectedTool && !selectedServer && (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            marginTop: '20px'
          }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Select a server and tool to configure parameters.
            </Text>
          </div>
        )}
      </>
    );
  };

  const renderLoopProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Loop Type
        </Text>
        <Select
          value={nodeData.config?.loopType || 'For Each'}
          onChange={(value) => handleConfigChange('loopType', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="For Loop">For Loop</Select.Option>
          <Select.Option value="For Each">For Each</Select.Option>
          <Select.Option value="While Loop">While Loop</Select.Option>
          <Select.Option value="Do While Loop">Do While Loop</Select.Option>
        </Select>
      </div>

      {['For Each'].includes(nodeData.config?.loopType) && (
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Items
          </Text>
          <TextArea
            placeholder="['item1', 'item2', 'item3']"
            value={nodeData.config?.items || "['item1', 'item2']"}
            onChange={(e) => handleConfigChange('items', e.target.value)}
            rows={3}
            style={{
              fontFamily: 'ui-monospace, monospace',
              fontSize: '12px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#fafafa'
            }}
          />
          <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
            Array or object to iterate over. Type "&lt;" to reference other blocks.
          </Text>

        </div>
      )}

      {['While Loop', 'Do While Loop'].includes(nodeData.config?.loopType) && (
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Condition
          </Text>
          <Input
            placeholder="e.g., counter < 10"
            value={nodeData.config?.condition || ''}
            onChange={(e) => handleConfigChange('condition', e.target.value)}
            style={{
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
            }}
          />
          <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
            JavaScript expression that returns true/false.
          </Text>
        </div>
      )}

      {nodeData.config?.loopType === 'For Loop' && (
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Loop Range
          </Text>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="Start"
              value={nodeData.config?.start || 0}
              onChange={(e) => handleConfigChange('start', parseInt(e.target.value))}
              style={{ width: '33%', borderRadius: '8px 0 0 8px' }}
            />
            <Input
              placeholder="End"
              value={nodeData.config?.end || 10}
              onChange={(e) => handleConfigChange('end', parseInt(e.target.value))}
              style={{ width: '34%', borderRadius: 0 }}
            />
            <Input
              placeholder="Step"
              value={nodeData.config?.step || 1}
              onChange={(e) => handleConfigChange('step', parseInt(e.target.value))}
              style={{ width: '33%', borderRadius: '0 8px 8px 0' }}
            />
          </Space.Compact>
          <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
            i = Start; i &lt; End; i += Step
          </Text>

        </div>
      )}
    </>
  );

  const renderParallelProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Parallel Type
        </Text>
        <Select
          value={nodeData.config?.parallelType || 'Parallel Each'}
          onChange={(value) => handleConfigChange('parallelType', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="Parallel Count">Parallel Count</Select.Option>
          <Select.Option value="Parallel Each">Parallel Each</Select.Option>
        </Select>
      </div>

      {nodeData.config?.parallelType === 'Parallel Count' && (
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Parallel Count
          </Text>
          <Input
            type="number"
            min="1"
            max="100"
            value={nodeData.config?.iterations || 5}
            onChange={(e) => handleConfigChange('iterations', parseInt(e.target.value))}
            style={{
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
            }}
          />
          <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
            Number of parallel executions.
          </Text>
        </div>
      )}

      {nodeData.config?.parallelType === 'Parallel Each' && (
        <div style={{ marginBottom: '20px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
            Items
          </Text>
          <TextArea
            placeholder="['task1', 'task2', 'task3']"
            value={nodeData.config?.items || "['task1', 'task2']"}
            onChange={(e) => handleConfigChange('items', e.target.value)}
            rows={3}
            style={{
              fontFamily: 'ui-monospace, monospace',
              fontSize: '12px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#fafafa'
            }}
          />
          <Text type="secondary" style={{ fontSize: '11px', marginTop: '4px' }}>
            Array to split across parallel workers. Type  "&lt;" to reference other blocks.
          </Text>
        </div>
      )}
    </>
  );

  const renderFunctionProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569' }}>
            Remote Code Execution
          </Text>
          <Tooltip title="Enable remote code execution">
            <InfoCircleOutlined style={{ fontSize: '12px', color: '#94a3b8' }} />
          </Tooltip>
        </div>
        <Switch
          checked={nodeData.config?.remoteExecution || false}
          onChange={(checked) => handleConfigChange('remoteExecution', checked)}
          style={{ marginBottom: '12px' }}
        />
      </div>

      {(nodeData.config?.remoteExecution || false) && (
        <>
          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
              Language
            </Text>
            <Select
              value={nodeData.config?.language || 'JavaScript'}
              onChange={(value) => handleConfigChange('language', value)}
              style={{ width: '100%' }}
              size="large"
            >
              <Select.Option value="JavaScript">JavaScript</Select.Option>
              <Select.Option value="Python">Python</Select.Option>
            </Select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
              Code
            </Text>
            <TextArea
              placeholder={`Write ${nodeData.config?.language || 'JavaScript'}...`}
              value={nodeData.config?.code || ''}
              onChange={(e) => handleConfigChange('code', e.target.value)}
              rows={10}
              style={{
                fontFamily: 'ui-monospace, monospace',
                fontSize: '12px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                background: '#fafafa'
              }}
            />
          </div>
        </>
      )}

      {!nodeData.config?.remoteExecution && (
        <div style={{
          padding: '16px',
          background: '#f8fafc',
          borderRadius: '8px',
          border: '1px dashed #cbd5e1',
          textAlign: 'center'
        }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            Enable "Remote Code Execution" to write custom code
          </Text>
        </div>
      )}
    </>
  );

  const renderAPIProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          URL <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Input
          placeholder="https://api.example.com/endpoint"
          value={nodeData.config?.url || ''}
          onChange={(e) => handleConfigChange('url', e.target.value)}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Method <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.method || 'GET'}
          onChange={(value) => handleConfigChange('method', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="GET">
            <Tag color="blue">GET</Tag>
          </Select.Option>
          <Select.Option value="POST">
            <Tag color="green">POST</Tag>
          </Select.Option>
          <Select.Option value="PUT">
            <Tag color="orange">PUT</Tag>
          </Select.Option>
          <Select.Option value="DELETE">
            <Tag color="red">DELETE</Tag>
          </Select.Option>
          <Select.Option value="PATCH">
            <Tag color="purple">PATCH</Tag>
          </Select.Option>
        </Select>
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569' }}>
            Query Parameters
          </Text>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            onClick={addQueryParam}
            style={{ borderRadius: '6px' }}
          >
            Add
          </Button>
        </div>
        {nodeData.config?.queryParams?.length === 0 ? (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            textAlign: 'center'
          }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>No parameters added</Text>
          </div>
        ) : (
          nodeData.config?.queryParams?.map((param, index) => (
            <div key={index} style={{ marginBottom: '8px' }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Key"
                  value={param.key}
                  onChange={(e) => updateQueryParam(index, 'key', e.target.value)}
                  style={{ width: '40%', borderRadius: '8px 0 0 8px' }}
                />
                <Input
                  placeholder="Value"
                  value={param.value}
                  onChange={(e) => updateQueryParam(index, 'value', e.target.value)}
                  style={{ width: '50%', borderRadius: 0 }}
                />
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => deleteQueryParam(index)}
                  danger
                  style={{ width: '10%', borderRadius: '0 8px 8px 0' }}
                />
              </Space.Compact>
            </div>
          ))
        )}
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569' }}>
            Headers
          </Text>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            onClick={addHeader}
            style={{ borderRadius: '6px' }}
          >
            Add
          </Button>
        </div>
        {nodeData.config?.headers?.length === 0 ? (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            textAlign: 'center'
          }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>No headers added</Text>
          </div>
        ) : (
          nodeData.config?.headers?.map((header, index) => (
            <div key={index} style={{ marginBottom: '8px' }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Key"
                  value={header.key}
                  onChange={(e) => updateHeader(index, 'key', e.target.value)}
                  style={{ width: '40%', borderRadius: '8px 0 0 8px' }}
                />
                <Input
                  placeholder="Value"
                  value={header.value}
                  onChange={(e) => updateHeader(index, 'value', e.target.value)}
                  style={{ width: '50%', borderRadius: 0 }}
                />
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => deleteHeader(index)}
                  danger
                  style={{ width: '10%', borderRadius: '0 8px 8px 0' }}
                />
              </Space.Compact>
            </div>
          ))
        )}
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Request Body
        </Text>
        <TextArea
          placeholder='{"key": "value"}'
          value={nodeData.config?.body || ''}
          onChange={(e) => handleConfigChange('body', e.target.value)}
          rows={8}
          style={{
            fontFamily: 'ui-monospace, monospace',
            fontSize: '12px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            background: '#fafafa'
          }}
        />
      </div>
    </>
  );

  const renderConditionProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          If Condition
        </Text>
        <Input
          placeholder="e.g., response.status === 200"
          value={nodeData.config?.branches?.[0]?.condition || ''}
          onChange={(e) => {
            const updatedBranches = [...(nodeData.config?.branches || [{ type: 'if', condition: '' }, { type: 'else', condition: null }])];
            updatedBranches[0].condition = e.target.value;
            handleConfigChange('branches', updatedBranches);
          }}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px'
          }}
        />
      </div>

      <div style={{
        padding: '16px',
        background: '#fef3c7',
        borderRadius: '8px',
        border: '1px solid #fbbf24'
      }}>
        <Text style={{ fontSize: '12px', color: '#92400e' }}>
          💡 The else branch will execute when the if condition evaluates to false
        </Text>
      </div>
    </>
  );

  const renderChatProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Description
        </Text>
        <TextArea
          placeholder="Describe this chat trigger..."
          value={nodeData.config?.description || ''}
          onChange={(e) => handleConfigChange('description', e.target.value)}
          rows={4}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '12px' }}>
          Output Schema
        </Text>
        <div style={{
          padding: '16px',
          background: '#fafafa',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <Text code style={{ fontSize: '12px', color: '#475569' }}>input</Text>
            <Tag color="blue">string</Tag>
          </div>
          <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <Text code style={{ fontSize: '12px', color: '#475569' }}>conversationId</Text>
            <Tag color="blue">string</Tag>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Text code style={{ fontSize: '12px', color: '#475569' }}>files</Text>
            <Tag color="purple">files</Tag>
          </div>
        </div>
      </div>
    </>
  );

  const renderAgentProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          System Prompt
        </Text>
        <TextArea
          placeholder="Enter system prompt..."
          value={nodeData.config?.systemPrompt || ''}
          onChange={(e) => handleConfigChange('systemPrompt', e.target.value)}
          rows={4}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          User Prompt
        </Text>
        <TextArea
          placeholder="Enter context or user message..."
          value={nodeData.config?.userPrompt || ''}
          onChange={(e) => handleConfigChange('userPrompt', e.target.value)}
          rows={4}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Model <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.model || 'gpt-4o'}
          onChange={(value) => handleConfigChange('model', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="gpt-4o">GPT-4o</Select.Option>
          <Select.Option value="gpt-4-turbo">GPT-4 Turbo</Select.Option>
          <Select.Option value="claude-3-opus">Claude 3 Opus</Select.Option>
          <Select.Option value="gemini-pro">Gemini Pro</Select.Option>
        </Select>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Temperature
        </Text>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Input
            type="number"
            min="0"
            max="2"
            step="0.1"
            value={nodeData.config?.temperature || 1.0}
            onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
            style={{ width: '80px', borderRadius: '8px' }}
          />
          <div style={{ flex: 1 }}>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={nodeData.config?.temperature || 1.0}
              onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#6366f1' }}
            />
          </div>
        </div>
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Tools
        </Text>
        <div style={{
          padding: '12px',
          background: '#f8fafc',
          borderRadius: '8px',
          border: '1px dashed #cbd5e1'
        }}>
          <Button
            type="dashed"
            block
            icon={<PlusOutlined />}
            onClick={() => {
              const updatedTools = [...(nodeData.config?.tools || []), { name: '', description: '' }];
              handleConfigChange('tools', updatedTools);
            }}
            style={{ borderRadius: '6px' }}
          >
            Add Tool
          </Button>
        </div>
        {nodeData.config?.tools?.map((tool, index) => (
          <div key={index} style={{ marginTop: '8px' }}>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                placeholder="Tool Name"
                value={tool.name}
                onChange={(e) => {
                  const updatedTools = [...nodeData.config.tools];
                  updatedTools[index].name = e.target.value;
                  handleConfigChange('tools', updatedTools);
                }}
                style={{ width: '50%', borderRadius: '8px 0 0 8px' }}
              />
              <Input
                placeholder="Description"
                value={tool.description}
                onChange={(e) => {
                  const updatedTools = [...nodeData.config.tools];
                  updatedTools[index].description = e.target.value;
                  handleConfigChange('tools', updatedTools);
                }}
                style={{ width: '50%', borderRadius: '0 8px 8px 0' }}
              />
            </Space.Compact>
          </div>
        ))}
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Response Format
        </Text>
        <TextArea
          placeholder='Enter JSON schema...'
          value={nodeData.config?.responseFormat || ''}
          onChange={(e) => handleConfigChange('responseFormat', e.target.value)}
          rows={6}
          style={{
            fontFamily: 'ui-monospace, monospace',
            fontSize: '12px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            background: '#fafafa'
          }}
        />
      </div>
    </>
  );

  const renderEmailProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Operation <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.operation || 'Send Email'}
          onChange={(value) => handleConfigChange('operation', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="Send Email">Send Email</Select.Option>
          <Select.Option value="Draft Email">Draft Email</Select.Option>
          <Select.Option value="Read Emails">Read Emails</Select.Option>
        </Select>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Gmail Account <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.gmailAccount || ''}
          onChange={(value) => handleConfigChange('gmailAccount', value)}
          style={{ width: '100%' }}
          size="large"
          placeholder="Select Gmail account"
        >
          <Select.Option value="account1@gmail.com">account1@gmail.com</Select.Option>
          <Select.Option value="account2@gmail.com">account2@gmail.com</Select.Option>
        </Select>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          To <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Input
          placeholder="Recipient email address"
          value={nodeData.config?.to || ''}
          onChange={(e) => handleConfigChange('to', e.target.value)}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Subject <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Input
          placeholder="Email subject"
          value={nodeData.config?.subject || ''}
          onChange={(e) => handleConfigChange('subject', e.target.value)}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Body <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <TextArea
          placeholder="Email content"
          value={nodeData.config?.body || ''}
          onChange={(e) => handleConfigChange('body', e.target.value)}
          rows={6}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Attachments
        </Text>
        <Select
          mode="multiple"
          value={nodeData.config?.attachments || []}
          onChange={(value) => handleConfigChange('attachments', value)}
          style={{ width: '100%' }}
          placeholder="Select or upload file"
        >
          <Select.Option value="file1.pdf">file1.pdf</Select.Option>
          <Select.Option value="image.jpg">image.jpg</Select.Option>
          <Select.Option value="document.docx">document.docx</Select.Option>
        </Select>
      </div>
    </>
  );

  const renderGuardrailsProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Content to Validate <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <TextArea
          placeholder="Enter content to validate..."
          value={nodeData.config?.contentToValidate || ''}
          onChange={(e) => handleConfigChange('contentToValidate', e.target.value)}
          rows={4}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Validation Type <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.validationType || 'Valid JSON'}
          onChange={(value) => handleConfigChange('validationType', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="Valid JSON">Valid JSON</Select.Option>
          <Select.Option value="Regex Match">Regex Match</Select.Option>
          <Select.Option value="Hallucination Check">Hallucination Check</Select.Option>
          <Select.Option value="PII Detection">PII Detection</Select.Option>
        </Select>
      </div>
    </>
  );

  const renderResponseProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Response Data Mode <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.responseDataMode || 'Builder'}
          onChange={(value) => handleConfigChange('responseDataMode', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="Builder">Builder</Select.Option>
          <Select.Option value="Raw">Raw</Select.Option>
        </Select>
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569' }}>
            Response Structure
          </Text>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => {
              const updatedStructure = [...(nodeData.config?.responseStructure || []), { name: '', value: '' }];
              handleConfigChange('responseStructure', updatedStructure);
            }}
            style={{ borderRadius: '6px' }}
          >
            Add Field
          </Button>
        </div>
        {nodeData.config?.responseStructure?.length === 0 ? (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            textAlign: 'center'
          }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>No fields added</Text>
          </div>
        ) : (
          nodeData.config?.responseStructure?.map((field, index) => (
            <div key={index} style={{ marginBottom: '8px' }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Name"
                  value={field.name}
                  onChange={(e) => {
                    const updatedStructure = [...nodeData.config.responseStructure];
                    updatedStructure[index].name = e.target.value;
                    handleConfigChange('responseStructure', updatedStructure);
                  }}
                  style={{ width: '40%', borderRadius: '8px 0 0 8px' }}
                />
                <Input
                  placeholder="Value"
                  value={field.value}
                  onChange={(e) => {
                    const updatedStructure = [...nodeData.config.responseStructure];
                    updatedStructure[index].value = e.target.value;
                    handleConfigChange('responseStructure', updatedStructure);
                  }}
                  style={{ width: '50%', borderRadius: 0 }}
                />
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    const updatedStructure = nodeData.config.responseStructure.filter((_, i) => i !== index);
                    handleConfigChange('responseStructure', updatedStructure);
                  }}
                  danger
                  style={{ width: '10%', borderRadius: '0 8px 8px 0' }}
                />
              </Space.Compact>
            </div>
          ))
        )}
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Status Code
        </Text>
        <Input
          type="number"
          min="100"
          max="599"
          value={nodeData.config?.statusCode || 200}
          onChange={(e) => handleConfigChange('statusCode', parseInt(e.target.value))}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <Divider style={{ margin: '24px 0' }} />

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <Text strong style={{ fontSize: '13px', color: '#475569' }}>
            Response Headers
          </Text>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => {
              const updatedHeaders = [...(nodeData.config?.responseHeaders || []), { key: '', value: '' }];
              handleConfigChange('responseHeaders', updatedHeaders);
            }}
            style={{ borderRadius: '6px' }}
          >
            Add Header
          </Button>
        </div>
        {nodeData.config?.responseHeaders?.length === 0 ? (
          <div style={{
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            textAlign: 'center'
          }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>No headers added</Text>
          </div>
        ) : (
          nodeData.config?.responseHeaders?.map((header, index) => (
            <div key={index} style={{ marginBottom: '8px' }}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Key"
                  value={header.key}
                  onChange={(e) => {
                    const updatedHeaders = [...nodeData.config.responseHeaders];
                    updatedHeaders[index].key = e.target.value;
                    handleConfigChange('responseHeaders', updatedHeaders);
                  }}
                  style={{ width: '40%', borderRadius: '8px 0 0 8px' }}
                />
                <Input
                  placeholder="Value"
                  value={header.value}
                  onChange={(e) => {
                    const updatedHeaders = [...nodeData.config.responseHeaders];
                    updatedHeaders[index].value = e.target.value;
                    handleConfigChange('responseHeaders', updatedHeaders);
                  }}
                  style={{ width: '50%', borderRadius: 0 }}
                />
                <Button
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    const updatedHeaders = nodeData.config.responseHeaders.filter((_, i) => i !== index);
                    handleConfigChange('responseHeaders', updatedHeaders);
                  }}
                  danger
                  style={{ width: '10%', borderRadius: '0 8px 8px 0' }}
                />
              </Space.Compact>
            </div>
          ))
        )}
      </div>
    </>
  );

  const renderRouterProperties = () => (
    <>
      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Prompt <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <TextArea
          placeholder="Route to the correct block based on the input..."
          value={nodeData.config?.prompt || ''}
          onChange={(e) => handleConfigChange('prompt', e.target.value)}
          rows={6}
          style={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <Text strong style={{ fontSize: '13px', color: '#475569', display: 'block', marginBottom: '8px' }}>
          Model <span style={{ color: '#ef4444' }}>*</span>
        </Text>
        <Select
          value={nodeData.config?.model || 'gpt-4o'}
          onChange={(value) => handleConfigChange('model', value)}
          style={{ width: '100%' }}
          size="large"
        >
          <Select.Option value="gpt-4o">GPT-4o</Select.Option>
          <Select.Option value="gpt-4-turbo">GPT-4 Turbo</Select.Option>
          <Select.Option value="claude-3-opus">Claude 3 Opus</Select.Option>
          <Select.Option value="gemini-pro">Gemini Pro</Select.Option>
        </Select>
      </div>
    </>
  );

  return (
    <div style={{
      padding: '24px',
      width: '20%',
      background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
      height: '100%',
      borderLeft: '1px solid #e2e8f0',
      overflowY: 'auto'
    }}>
      <Card
        style={{
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        }}
        bodyStyle={{ padding: '24px' }}
      >
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: `linear-gradient(135deg, ${getNodeColor()}15, ${getNodeColor()}30)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '12px'
            }}>
              {getNodeIcon()}
            </div>
            <div style={{ flex: 1 }}>
              <Title level={5} style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
                {nodeData.label || nodeData.type}
              </Title>
              <Tag
                color={getNodeColor()}
                style={{
                  marginTop: '4px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 500
                }}
              >
                {nodeData.type?.toUpperCase()}
              </Tag>
            </div>
          </div>
        </div>

        <Divider style={{ margin: '0 0 24px 0' }} />

        {nodeData.type === 'api' && renderAPIProperties()}
        {nodeData.type === 'condition' && renderConditionProperties()}
        {nodeData.type === 'chat' && renderChatProperties()}
        {nodeData.type === 'agent' && renderAgentProperties()}
        {nodeData.type === 'email' && renderEmailProperties()}
        {nodeData.type === 'guardrails' && renderGuardrailsProperties()}
        {nodeData.type === 'response' && renderResponseProperties()}
        {nodeData.type === 'router' && renderRouterProperties()}
        {nodeData.type === 'function' && renderFunctionProperties()}
        {nodeData.type === 'loop' && renderLoopProperties()}
        {nodeData.type === 'parallel' && renderParallelProperties()}
        {nodeData.type === 'mcp-tool' && renderMCPTOOLProperties()}

        {!['api', 'condition', 'chat', 'agent', 'email', 'guardrails', 'response', 'router', 'function',
          'loop', 'parallel', 'mcp-tool'
        ].includes(nodeData.type) && (
            <div style={{
              padding: '24px',
              background: '#f8fafc',
              borderRadius: '8px',
              textAlign: 'center',
              border: '1px dashed #cbd5e1'
            }}>
              <Text type="secondary">No properties available for this node type.</Text>
            </div>
          )}
      </Card>
    </div>
  );
}