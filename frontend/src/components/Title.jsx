import React from "react";

const Title = ({ text1, text2 }) => (
  <div className='inline-flex gap-2 items-center mb-3'>
    <p className='text-xl md:text-2xl lg:text-3xl font-bold'>
      <span className='text-gray-600'>{text1}</span>
      <span className='text-blue-600 ml-2'>{text2}</span>
    </p>
    <div className='w-16 h-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full ml-4'></div>
  </div>
);

export default Title;
