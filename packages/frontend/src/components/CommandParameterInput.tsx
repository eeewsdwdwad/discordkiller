import { useState } from 'react';
import { CommandOption, CommandOptionType } from '@nexus/shared';

interface CommandParameterInputProps {
  option: CommandOption;
  value: any;
  onChange: (value: any) => void;
}

export function CommandParameterInput({
  option,
  value,
  onChange,
}: CommandParameterInputProps) {
  const renderInput = () => {
    switch (option.type) {
      case CommandOptionType.STRING:
        if (option.choices && option.choices.length > 0) {
          return (
            <select
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required={option.required}
            >
              <option value="">Select {option.name}</option>
              {option.choices.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.name}
                </option>
              ))}
            </select>
          );
        }
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={option.description}
            minLength={option.minLength}
            maxLength={option.maxLength}
            required={option.required}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        );

      case CommandOptionType.INTEGER:
      case CommandOptionType.NUMBER:
        return (
          <input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(option.type === CommandOptionType.INTEGER ? parseInt(e.target.value) : parseFloat(e.target.value))}
            placeholder={option.description}
            min={option.minValue}
            max={option.maxValue}
            step={option.type === CommandOptionType.INTEGER ? 1 : 'any'}
            required={option.required}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        );

      case CommandOptionType.BOOLEAN:
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => onChange(e.target.checked)}
              className="w-5 h-5 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
            />
            <span className="text-gray-300">{option.description}</span>
          </label>
        );

      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={option.description}
            required={option.required}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        );
    }
  };

  return (
    <div className="mb-3">
      <label className="block text-sm font-medium text-gray-300 mb-1">
        {option.name}
        {option.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {renderInput()}
      <p className="text-xs text-gray-500 mt-1">{option.description}</p>
    </div>
  );
}
