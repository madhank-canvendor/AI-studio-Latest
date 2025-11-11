import React, { useCallback, useEffect, useState, useRef } from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider
} from 'react-flow-renderer';
import { Button, Space, Tooltip, Badge, notification, Modal, Input, Form } from 'antd';
import {
  DownloadOutlined, ClearOutlined, ZoomInOutlined, ZoomOutOutlined, FullscreenOutlined
} from '@ant-design/icons';
import { v4 as uuidv4 } from 'uuid';
import IconNode from './IconNode';
import { PropertyPanel } from './PropertyPanel';

const nodeTypes = { icon: IconNode };

function CanvasInner({ onWorkflowCreated, selectedProjectId }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const { project, fitView, zoomIn, zoomOut } = useReactFlow();

  const [workflowMeta, setWorkflowMeta] = useState({
    name: "",
    description: "",
    trigger_type: "chat",
    created_by: "admin@example.com"
  });

  const [isNewProjectModalVisible, setNewProjectModalVisible] = useState(false);
  const [form] = Form.useForm();

  const [menuPosition, setMenuPosition] = useState(null);
  const [contextNode, setContextNode] = useState(null);
  const contextMenuRef = useRef(null);

  const openNewProjectModal = () => {
    form.resetFields();
    setNewProjectModalVisible(true);
  };
  const closeNewProjectModal = () => setNewProjectModalVisible(false);

  const handleNewProjectSubmit = (values) => {
    setWorkflowMeta((prev) => ({
      ...prev,
      name: values.name,
      description: values.description,
    }));
    setNewProjectModalVisible(false);
  };

  const runWorkflow = useCallback(() => {
    const exportNodes = nodes.map(node => {
      const nodeType = node.data?.type ?? node.type ?? "unknown";
      const exportNode = { id: node.id, type: nodeType };
      if (node.data?.label) exportNode.label = node.data.label;
      if (node.data?.config) exportNode.config = node.data.config;
      if (node.data?.properties) exportNode.properties = node.data.properties;
      if (node.position) exportNode.position = node.position;
      return exportNode;
    });
    const exportEdges = edges.map(e => ({ source: e.source, target: e.target }));
    const fullExport = {
      ...workflowMeta,
      workflow_json: { nodes: exportNodes, edges: exportEdges },
      project_id: selectedProjectId || undefined
    };
    fetch('http://192.168.0.43:8038/aistudio/api/workflows', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'X-API-Key': 'CAN@123',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fullExport)
    })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        notification.success({
          message: 'Workflow successfully created!',
          description: data.workflow_id ? `ID: ${data.workflow_id}` : '',
          duration: 3
        });
        if (typeof onWorkflowCreated === 'function') onWorkflowCreated();
        setTimeout(() => {
          setWorkflowMeta({
            name: "", description: "", trigger_type: "chat", created_by: "admin@example.com"
          });
          form.resetFields();
        }, 3000);
      }).catch(err => {
        notification.error({
          message: 'Workflow Creation Failed',
          description: err.message,
          duration: 5
        });
      });
  }, [nodes, edges, workflowMeta, setNodes, setEdges, onWorkflowCreated, form, selectedProjectId]);

  const onConnect = useCallback((params) => setEdges((eds) =>
    addEdge({
      ...params,
      animated: true,
      markerEnd: { type: 'arrowclosed' },
      style: { stroke: '#6366f1', strokeWidth: 2.5 }
    }, eds)
  ), [setEdges]);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    const rawData = event.dataTransfer.getData('application/reactflow');
    let control;
    try {
      control = JSON.parse(rawData);
    } catch (err) {
      console.warn('Invalid control JSON dropped:', err);
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = project({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top
    });
    const newNode = {
      id: uuidv4(),
      type: 'icon',
      position,
      data: {
        label: control.label,
        type: control.type,
        icon: control.icon,
        properties: control.properties,
        config: control.config || {},
      }
    };
    setNodes((nds) => [...nds, newNode]);
  }, [project, setNodes]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onNodeClick = useCallback((event, node) => setSelectedNode(node), []);
  const onPaneClick = useCallback(() => setSelectedNode(null), []);
  const onNodeContextMenu = useCallback((event, node) => {
    event.preventDefault();
    setContextNode(node);
    setMenuPosition({ x: event.clientX, y: event.clientY });
  }, []);
  const onUpdateNode = useCallback((nodeId, updatedData) => {
    setNodes(nds => nds.map(node => node.id === nodeId ? { ...node, data: updatedData } : node));
  }, [setNodes]);

  useEffect(() => {
    if (!menuPosition) return;
    const handleClick = (event) => {
      if (contextMenuRef.current?.contains(event.target)) return;
      setMenuPosition(null);
      setContextNode(null);
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [menuPosition]);

  useEffect(() => {
    const handleScroll = () => {
      setMenuPosition(null);
      setContextNode(null);
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const handleDeleteNode = useCallback(() => {
    if (!contextNode) return;
    setNodes((nds) => nds.filter((n) => n.id !== contextNode.id));
    setEdges((eds) => eds.filter((e) => e.source !== contextNode.id && e.target !== contextNode.id));
    setMenuPosition(null);
    setContextNode(null);
  }, [contextNode, setNodes, setEdges]);

  const exportWorkflow = useCallback(() => {
    const exportNodes = nodes.map(node => {
      const nodeType = node.data?.type ?? node.type ?? "unknown";
      const exportNode = { id: node.id, type: nodeType };
      if (node.data?.label) exportNode.label = node.data.label;
      if (node.data?.config) exportNode.config = node.data.config;
      if (node.data?.properties) exportNode.properties = node.data.properties;
      if (node.position) exportNode.position = node.position;
      return exportNode;
    });
    const exportEdges = edges.map(e => ({ source: e.source, target: e.target }));
    const fullExport = {
      ...workflowMeta,
      workflow_json: { nodes: exportNodes, edges: exportEdges }
    };
    const blob = new Blob([JSON.stringify(fullExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges, workflowMeta]);

  const clearCanvas = useCallback(() => {
    Modal.confirm({
      title: 'Clear Canvas',
      content: 'Are you sure you want to clear all nodes and connections from the canvas?',
      okText: 'Yes, clear it',
      okType: 'danger',
      cancelText: 'Cancel',
      centered: true,
      onOk: () => {
        setNodes([]);
        setEdges([]);
        setSelectedNode(null);
      }
    });
  }, [setNodes, setEdges]);

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.2, duration: 300 });
  }, [fitView]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.key === 'Delete') && selectedNode) {
        setNodes((nds) => nds.filter(n => n.id !== selectedNode.id));
        setEdges((eds) => eds.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
        setSelectedNode(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNode, setNodes, setEdges]);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f8fafc' }}>
      <div style={{ flex: 1, position: 'relative' }} onDrop={onDrop} onDragOver={onDragOver}>
        <div style={{
          position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 5,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', padding: '12px 20px',
          borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)',
        }}>
          <Space size="middle">
            <Badge count={nodes.length} showZero color="#6366f1">
              <Tooltip title="Number of nodes">
                <div style={{ fontSize: 14, fontWeight: 600, color: '#64748b', padding: '0 8px', minWidth: 40 }}>Nodes</div>
              </Tooltip>
            </Badge>
            <div style={{ width: 1, height: 24, background: '#e2e8f0' }} />
            <Tooltip title="Zoom In">
              <Button type="text" icon={<ZoomInOutlined />} onClick={() => zoomIn({ duration: 300 })} style={{ borderRadius: 8 }} />
            </Tooltip>
            <Tooltip title="Zoom Out">
              <Button type="text" icon={<ZoomOutOutlined />} onClick={() => zoomOut({ duration: 300 })} style={{ borderRadius: 8 }} />
            </Tooltip>
            <Tooltip title="Fit View">
              <Button type="text" icon={<FullscreenOutlined />} onClick={handleFitView} style={{ borderRadius: 8 }} />
            </Tooltip>
            <div style={{ width: 1, height: 24, background: '#e2e8f0' }} />
            <Tooltip title="Clear Canvas">
              <Button type="text" danger icon={<ClearOutlined />} onClick={clearCanvas} style={{ borderRadius: 8 }} />
            </Tooltip>
            <Tooltip title="Export Workflow">
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={exportWorkflow}
                style={{
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  border: 'none',
                  boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                }}
              >
                Export
              </Button>
            </Tooltip>
            <Tooltip title="Run Workflow (Send API)">
              <Button
                type="primary"
                onClick={runWorkflow}
                style={{
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
                  border: 'none',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
                }}
              >
                Run
              </Button>
            </Tooltip>
            <Tooltip title="Create New Project">
              <Button type="dashed" onClick={openNewProjectModal}>
                New Project
              </Button>
            </Tooltip>
          </Space>
        </div>
        {nodes.length === 0 && (
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)', textAlign: 'center', zIndex: 1, pointerEvents: 'none'
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>
              Start Building Your Workflow
            </div>
            <div style={{ fontSize: 14, color: '#cbd5e1' }}>
              Drag and drop components from the left panel
            </div>
          </div>
        )}
        {menuPosition && (
          <div
            ref={contextMenuRef}
            style={{
              position: 'fixed',
              top: menuPosition.y,
              left: menuPosition.x,
              background: '#fff',
              border: '1px solid #d1d5db',
              borderRadius: 6,
              boxShadow: '0 2px 8px rgba(0,0,0,0.14)',
              zIndex: 100,
              minWidth: 100,
              padding: 0,
              cursor: 'pointer'
            }}
          >
            <div
              style={{ padding: '8px 18px', color: '#ef4444', fontWeight: 500 }}
              onClick={handleDeleteNode}
            >
              Delete
            </div>
          </div>
        )}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onNodeContextMenu={onNodeContextMenu}
          nodeTypes={nodeTypes}
          fitView
          style={{ background: '#f8fafc' }}
          defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
          defaultEdgeOptions={{
            animated: true,
            style: { strokeWidth: 2.5 }
          }}
        >
          <Background
            variant="dots"
            gap={20}
            size={1.5}
            color="#cbd5e1"
            style={{ background: '#f8fafc' }}
          />
          <Controls
            style={{
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(0,0,0,0.05)',
              borderRadius: 12,
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              overflow: 'hidden',
            }}
          />
        </ReactFlow>
      </div>
      <PropertyPanel selectedNode={selectedNode} onUpdateNode={onUpdateNode} />
      <Modal
        title="Create New Project"
        open={isNewProjectModalVisible}
        onCancel={closeNewProjectModal}
        onOk={() => form.submit()}
        okText="Create"
        centered
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleNewProjectSubmit}
          initialValues={{ name: workflowMeta.name, description: workflowMeta.description }}
        >
          <Form.Item
            label="Project Name"
            name="name"
            rules={[{ required: true, message: 'Please enter a project name' }]}
          >
            <Input placeholder="Enter project name" />
          </Form.Item>
          <Form.Item
            label="Project Description"
            name="description"
            rules={[{ required: true, message: 'Please enter a project description' }]}
          >
            <Input.TextArea placeholder="Enter project description" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export function Canvas({ onWorkflowCreated, selectedProjectId }) {
  return (
    <ReactFlowProvider>
      <CanvasInner onWorkflowCreated={onWorkflowCreated} selectedProjectId={selectedProjectId} />
    </ReactFlowProvider>
  );
}



// import React, { useCallback, useEffect, useState, useRef } from 'react';
// import ReactFlow, {
//   addEdge,
//   Background,
//   Controls,
//   useNodesState,
//   useEdgesState,
//   useReactFlow,
//   ReactFlowProvider
// } from 'react-flow-renderer';
// import { Button, Space, Tooltip, Badge, notification, Modal, Input, Form } from 'antd';
// import {
//   DownloadOutlined,
//   ClearOutlined,
//   ZoomInOutlined,
//   ZoomOutOutlined,
//   FullscreenOutlined
// } from '@ant-design/icons';
// import { v4 as uuidv4 } from 'uuid';
// import IconNode from './IconNode';
// import { PropertyPanel } from './PropertyPanel';

// const nodeTypes = { icon: IconNode };

// function CanvasInner({ onWorkflowCreated }) {
//   const [nodes, setNodes, onNodesChange] = useNodesState([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState([]);
//   const [selectedNode, setSelectedNode] = useState(null);
//   const { project, fitView, zoomIn, zoomOut } = useReactFlow();

//   // Workflow meta state holding name and description etc
//   const [workflowMeta, setWorkflowMeta] = useState({
//     name: "",
//     description: "",
//     trigger_type: "chat",
//     created_by: "admin@example.com"
//   });

//   // New Project modal and form state
//   const [isNewProjectModalVisible, setNewProjectModalVisible] = useState(false);
//   const [form] = Form.useForm();

//   const [menuPosition, setMenuPosition] = useState(null);
//   const [contextNode, setContextNode] = useState(null);
//   const contextMenuRef = useRef(null);

//   // Handlers for New Project modal open and close
//   const openNewProjectModal = () => {
//     // Reset form fields initially to empty or default before showing modal
//     form.resetFields();
//     setNewProjectModalVisible(true);
//   };

//   const closeNewProjectModal = () => {
//     setNewProjectModalVisible(false);
//   };

//   // When user submits new project form
//   const handleNewProjectSubmit = (values) => {
//     // Update workflowMeta with new name and description from form
//     setWorkflowMeta((prev) => ({
//       ...prev,
//       name: values.name,
//       description: values.description,
//     }));
//     setNewProjectModalVisible(false);
//   };

//   // Updated workflow run handler using current workflowMeta state
//   const runWorkflow = useCallback(() => {
//     const exportNodes = nodes.map(node => {
//       const nodeType = node.data?.type ?? node.type ?? "unknown";
//       const exportNode = { id: node.id, type: nodeType };
//       if (node.data?.label) exportNode.label = node.data.label;
//       if (node.data?.config) exportNode.config = node.data.config;
//       if (node.data?.properties) exportNode.properties = node.data.properties;
//       if (node.position) exportNode.position = node.position;
//       return exportNode;
//     });

//     const exportEdges = edges.map(e => ({ source: e.source, target: e.target }));

//     // Compose full export payload with latest workflowMeta
//     const fullExport = { ...workflowMeta, workflow_json: { nodes: exportNodes, edges: exportEdges } };

//     fetch('http://192.168.0.43:8038/aistudio/api/workflows', {
//       method: 'POST',
//       headers: {
//         'accept': 'application/json',
//         'X-API-Key': 'CAN@123',
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(fullExport)
//     })
//       .then(res => {
//         if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
//         return res.json();
//       })
//       .then(data => {
//         notification.success({
//           message: 'Workflow successfully created!',
//           description: (
//             <div>
//               {data.workflow_id && (
//                 <div>
//                   <strong>ID:</strong> {data.workflow_id}
//                 </div>
//               )}
//             </div>
//           ),
//           duration: 3
//         });
//         if (typeof onWorkflowCreated === 'function') {
//           onWorkflowCreated(); // Notify parent to refresh projects list
//         }
//         setTimeout(() => {
//           // setNodes([]);
//           // setEdges([]);
//           // setSelectedNode(null);
//           // Reset workflowMeta to default after run
//           setWorkflowMeta({
//             name: "Email Processing Workflow1002",
//             description: "Processes incoming emails",
//             trigger_type: "chat",
//             created_by: "admin@example.com"
//           });
//           // Reset new project form too
//           form.resetFields();
//         }, 3000);
//       }).catch(err => {
//         notification.error({
//           message: 'Workflow Creation Failed',
//           description: err.message,
//           duration: 5
//         });
//       });
//   }, [nodes, edges, workflowMeta, setNodes, setEdges, onWorkflowCreated, form]);

//   const onConnect = useCallback((params) => setEdges((eds) =>
//     addEdge({
//       ...params,
//       animated: true,
//       markerEnd: { type: 'arrowclosed' },
//       style: { stroke: '#6366f1', strokeWidth: 2.5 }
//     }, eds)
//   ), [setEdges]);

//   const onDrop = useCallback((event) => {
//     event.preventDefault();
//     const rawData = event.dataTransfer.getData('application/reactflow');
//     let control;
//     try {
//       control = JSON.parse(rawData);
//     } catch (err) {
//       console.warn('Invalid control JSON dropped:', err);
//       return;
//     }
//     const bounds = event.currentTarget.getBoundingClientRect();
//     const position = project({
//       x: event.clientX - bounds.left,
//       y: event.clientY - bounds.top
//     });
//     const newNode = {
//       id: uuidv4(),
//       type: 'icon',
//       position,
//       data: {
//         label: control.label,
//         type: control.type,
//         icon: control.icon,
//         properties: control.properties,
//         config: control.config || {},
//       }
//     };
//     setNodes((nds) => [...nds, newNode]);
//   }, [project, setNodes]);

//   const onDragOver = useCallback((event) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = 'move';
//   }, []);

//   const onNodeClick = useCallback((event, node) => {
//     setSelectedNode(node);
//   }, []);

//   const onPaneClick = useCallback(() => setSelectedNode(null), []);

//   const onNodeContextMenu = useCallback((event, node) => {
//     event.preventDefault();
//     setContextNode(node);
//     setMenuPosition({ x: event.clientX, y: event.clientY });
//   }, []);

//   const onUpdateNode = useCallback((nodeId, updatedData) => {
//     setNodes((nds) => nds.map((node) => node.id === nodeId ? { ...node, data: updatedData } : node));
//   }, [setNodes]);

//   useEffect(() => {
//     if (!menuPosition) return;
//     const handleClick = (event) => {
//       if (contextMenuRef.current?.contains(event.target)) return;
//       setMenuPosition(null);
//       setContextNode(null);
//     };
//     window.addEventListener('mousedown', handleClick);
//     return () => window.removeEventListener('mousedown', handleClick);
//   }, [menuPosition]);

//   useEffect(() => {
//     const handleScroll = () => {
//       setMenuPosition(null);
//       setContextNode(null);
//     };
//     window.addEventListener('scroll', handleScroll, true);
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, []);

//   const handleDeleteNode = useCallback(() => {
//     if (!contextNode) return;
//     setNodes((nds) => nds.filter((n) => n.id !== contextNode.id));
//     setEdges((eds) => eds.filter((e) => e.source !== contextNode.id && e.target !== contextNode.id));
//     setMenuPosition(null);
//     setContextNode(null);
//   }, [contextNode, setNodes, setEdges]);

//   const exportWorkflow = useCallback(() => {
//     const exportNodes = nodes.map(node => {
//       const nodeType = node.data?.type ?? node.type ?? "unknown";
//       const exportNode = { id: node.id, type: nodeType };
//       if (node.data?.label) exportNode.label = node.data.label;
//       if (node.data?.config) exportNode.config = node.data.config;
//       if (node.data?.properties) exportNode.properties = node.data.properties;
//       if (node.position) exportNode.position = node.position;
//       return exportNode;
//     });

//     const exportEdges = edges.map(e => ({ source: e.source, target: e.target }));

//     const fullExport = {
//       ...workflowMeta,
//       workflow_json: { nodes: exportNodes, edges: exportEdges }
//     };

//     const blob = new Blob([JSON.stringify(fullExport, null, 2)], { type: 'application/json' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `workflow-${new Date().getTime()}.json`;
//     a.click();
//     URL.revokeObjectURL(url);
//   }, [nodes, edges, workflowMeta]);

//   const clearCanvas = useCallback(() => {
//     Modal.confirm({
//       title: 'Clear Canvas',
//       content: 'Are you sure you want to clear all nodes and connections from the canvas?',
//       okText: 'Yes, clear it',
//       okType: 'danger',
//       cancelText: 'Cancel',
//       centered: true,
//       onOk: () => {
//         setNodes([]);
//         setEdges([]);
//         setSelectedNode(null);
//       }
//     });
//   }, [setNodes, setEdges]);

//   const handleFitView = useCallback(() => {
//     fitView({ padding: 0.2, duration: 300 });
//   }, [fitView]);

//   useEffect(() => {
//     const handleKeyDown = (event) => {
//       if ((event.key === 'Delete') && selectedNode) {
//         setNodes((nds) => nds.filter(n => n.id !== selectedNode.id));
//         setEdges((eds) => eds.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
//         setSelectedNode(null);
//       }
//     };
//     window.addEventListener('keydown', handleKeyDown);
//     return () => window.removeEventListener('keydown', handleKeyDown);
//   }, [selectedNode, setNodes, setEdges]);

//   return (
//     <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f8fafc' }}>
//       <div style={{ flex: 1, position: 'relative' }} onDrop={onDrop} onDragOver={onDragOver}>
//         {/* Toolbar */}
//         <div style={{
//           position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 5,
//           background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', padding: '12px 20px',
//           borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)',
//         }}>
//           <Space size="middle">
//             <Badge count={nodes.length} showZero color="#6366f1">
//               <Tooltip title="Number of nodes">
//                 <div style={{ fontSize: 14, fontWeight: 600, color: '#64748b', padding: '0 8px', minWidth: 40 }}>Nodes</div>
//               </Tooltip>
//             </Badge>
//             <div style={{ width: 1, height: 24, background: '#e2e8f0' }} />
//             <Tooltip title="Zoom In">
//               <Button type="text" icon={<ZoomInOutlined />} onClick={() => zoomIn({ duration: 300 })} style={{ borderRadius: 8 }} />
//             </Tooltip>
//             <Tooltip title="Zoom Out">
//               <Button type="text" icon={<ZoomOutOutlined />} onClick={() => zoomOut({ duration: 300 })} style={{ borderRadius: 8 }} />
//             </Tooltip>
//             <Tooltip title="Fit View">
//               <Button type="text" icon={<FullscreenOutlined />} onClick={handleFitView} style={{ borderRadius: 8 }} />
//             </Tooltip>
//             <div style={{ width: 1, height: 24, background: '#e2e8f0' }} />
//             <Tooltip title="Clear Canvas">
//               <Button type="text" danger icon={<ClearOutlined />} onClick={clearCanvas} style={{ borderRadius: 8 }} />
//             </Tooltip>
//             <Tooltip title="Export Workflow">
//               <Button
//                 type="primary"
//                 icon={<DownloadOutlined />}
//                 onClick={exportWorkflow}
//                 style={{
//                   borderRadius: 8,
//                   background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
//                   border: 'none',
//                   boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
//                 }}
//               >
//                 Export
//               </Button>
//             </Tooltip>
//             <Tooltip title="Run Workflow (Send API)">
//               <Button
//                 type="primary"
//                 onClick={runWorkflow}
//                 style={{
//                   borderRadius: 8,
//                   background: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
//                   border: 'none',
//                   boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
//                 }}
//               >
//                 Run
//               </Button>
//             </Tooltip>
//             <Tooltip title="Create New Project">
//               <Button type="dashed" onClick={openNewProjectModal}>
//                 New Project
//               </Button>
//             </Tooltip>
//           </Space>
//         </div>

//         {/* Empty State */}
//         {nodes.length === 0 && (
//           <div style={{
//             position: 'absolute', top: '50%', left: '50%',
//             transform: 'translate(-50%, -50%)', textAlign: 'center', zIndex: 1, pointerEvents: 'none'
//           }}>
//             <div style={{ fontSize: 18, fontWeight: 600, color: '#94a3b8', marginBottom: 8 }}>
//               Start Building Your Workflow
//             </div>
//             <div style={{ fontSize: 14, color: '#cbd5e1' }}>
//               Drag and drop components from the left panel
//             </div>
//           </div>
//         )}

//         {menuPosition && (
//           <div
//             ref={contextMenuRef}
//             style={{
//               position: 'fixed',
//               top: menuPosition.y,
//               left: menuPosition.x,
//               background: '#fff',
//               border: '1px solid #d1d5db',
//               borderRadius: 6,
//               boxShadow: '0 2px 8px rgba(0,0,0,0.14)',
//               zIndex: 100,
//               minWidth: 100,
//               padding: 0,
//               cursor: 'pointer'
//             }}
//           >
//             <div
//               style={{ padding: '8px 18px', color: '#ef4444', fontWeight: 500 }}
//               onClick={handleDeleteNode}
//             >
//               Delete
//             </div>
//           </div>
//         )}

//         <ReactFlow
//           nodes={nodes}
//           edges={edges}
//           onNodesChange={onNodesChange}
//           onEdgesChange={onEdgesChange}
//           onConnect={onConnect}
//           onNodeClick={onNodeClick}
//           onPaneClick={onPaneClick}
//           onNodeContextMenu={onNodeContextMenu}
//           nodeTypes={nodeTypes}
//           fitView
//           style={{ background: '#f8fafc' }}
//           defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
//           defaultEdgeOptions={{
//             animated: true,
//             style: { strokeWidth: 2.5 }
//           }}
//         >
//           <Background
//             variant="dots"
//             gap={20}
//             size={1.5}
//             color="#cbd5e1"
//             style={{ background: '#f8fafc' }}
//           />
//           <Controls
//             style={{
//               background: 'rgba(255,255,255,0.95)',
//               backdropFilter: 'blur(10px)',
//               border: '1px solid rgba(0,0,0,0.05)',
//               borderRadius: 12,
//               boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
//               overflow: 'hidden',
//             }}
//           />
//         </ReactFlow>
//       </div>
//       <PropertyPanel selectedNode={selectedNode} onUpdateNode={onUpdateNode} />

//       {/* New Project Modal with form */}
//       <Modal
//         title="Create New Project"
//         open={isNewProjectModalVisible}
//         onCancel={closeNewProjectModal}
//         onOk={() => form.submit()}
//         okText="Create"
//         centered
//       >
//         <Form
//           form={form}
//           layout="vertical"
//           onFinish={handleNewProjectSubmit}
//           initialValues={{ name: workflowMeta.name, description: workflowMeta.description }}
//         >
//           <Form.Item
//             label="Project Name"
//             name="name"
//             rules={[{ required: true, message: 'Please enter a project name' }]}
//           >
//             <Input placeholder="Enter project name" />
//           </Form.Item>

//           <Form.Item
//             label="Project Description"
//             name="description"
//             rules={[{ required: true, message: 'Please enter a project description' }]}
//           >
//             <Input.TextArea placeholder="Enter project description" rows={3} />
//           </Form.Item>
//         </Form>
//       </Modal>
//     </div>
//   );
// }

// export function Canvas({ onWorkflowCreated }) {
//   return (
//     <ReactFlowProvider>
//       <CanvasInner onWorkflowCreated={onWorkflowCreated} />
//     </ReactFlowProvider>
//   );
// }


