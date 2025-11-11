import { useState, useEffect } from 'react';

export function PropertiesModal({ node, onClose, onUpdate }) {
  const [props, setProps] = useState({ ...node.data.properties });

  useEffect(() => {
    setProps({ ...node.data.properties });
  }, [node]);

  const handleSave = () => {
    const updatedNode = {
      ...node,
      data: {
        ...node.data,
        properties: props,
        label: props.name || node.data.label,
      },
    };
    onUpdate(updatedNode);
    onClose();
  };

  return (
    <div className="modal">
      <h3>Properties for {node.data.label}</h3>
      <label>Name</label>
      <input
        value={props.name}
        onChange={(e) => setProps({ ...props, name: e.target.value })}
      />
      <label>Description</label>
      <input
        value={props.description}
        onChange={(e) => setProps({ ...props, description: e.target.value })}
      />
      <button onClick={handleSave}>Save</button>
      <button onClick={onClose}>Cancel</button>
    </div>
  );
}
