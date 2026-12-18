export type PythonSex = "Male" | "Female" | "Unsexed";
export type PythonStatus = "available" | "sold";

export interface PythonListing {
  id: string;
  code_id: string;
  morph_name: string;
  visual_genes: string[];
  het_genes: string[];
  sex: PythonSex;
  dob: string;
  weight_grams: number;
  feeding_habit: string;
  pairing_info: string | null;
  notes: string | null;
  price_idr: number | null;
  show_price: boolean;
  status: PythonStatus;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface PythonFormInput {
  code_id?: string;
  morph_name: string;
  visual_genes: string[];
  het_genes: string[];
  sex: PythonSex;
  dob: string;
  weight_grams: number;
  feeding_habit: string;
  pairing_info?: string | null;
  notes?: string | null;
  price_idr?: number | null;
  show_price: boolean;
  status: PythonStatus;
  images: string[];
}
