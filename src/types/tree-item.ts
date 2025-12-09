export interface TreeItem {
  id: string | number;
  parent: string | number | null;
  label: string;
  [key: string]: any;
}

export type TreeItems = TreeItem[];