
"use client";

import { useState } from 'react';
import { compressImage } from '@/ai/flows/compress-image';
import CompressImagePage from '../compress-image/page';


export default function Under100kbPage() {
    // This page reuses the compress image component and logic.
    // In a real app, you might pass a prop to the component
    // to specify the target size.
    return <CompressImagePage />;
}
