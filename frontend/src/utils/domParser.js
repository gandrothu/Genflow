import { v4 as uuidv4 } from "uuid";

/**
 * Walk JSON tree and extract nodes + edges
 * @param {Object} domJson - DOM JSON object
 * @param {string} pageName - Page name or URL
 * @param {string|null} parent - Parent node ID
 * @param {Array} nodes - accumulator for nodes
 * @param {Array} edges - accumulator for edges
 */
export function extractNodesAndEdges(domJson, pageName, parent = null, nodes = [], edges = []) {
    if (!domJson) return { nodes, edges };

    const tag = domJson.tag;
    const attributes = domJson.attributes || {};
    const children = domJson.children || [];
    let name;

    if (attributes.id) {
        name = `id: ${attributes.id}`;
    } else if (attributes["data-testid"]) {
        name = `test-id: ${attributes["data-testid"]}`;
    } else if (tag) {
        name = `tag: ${tag}`;
    } else {
        name = `text: ${domJson.text}`;
    }

    // Create node
    const nodeId = uuidv4();
    const node = {
        id: nodeId,
        name: name,
        page_name: pageName,
        type: tag,
        description: attributes.class || "",
        status: "captured"
    };
    nodes.push(node);

    // Edge from parent
    if (parent) {
        edges.push({
            id: uuidv4(),
            from_node: parent,
            to_node: nodeId,
            action: null,
            hypothesis: null,
            status: "captured"
        });
    }

    // Recurse children
    for (let child of children) {
        extractNodesAndEdges(child, pageName, nodeId, nodes, edges);
    }

    return { nodes, edges };
}
