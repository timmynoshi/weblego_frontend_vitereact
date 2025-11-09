import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/animate-ui/components/radix/accordion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

import brickheadzLogo from '../../assets/images/theme_images/brickheadz-logo.png';
import cityLogo from '../../assets/images/theme_images/city-logo.png';
import classicLogo from '../../assets/images/theme_images/classic-logo.png';
import starwarsLogo from '../../assets/images/theme_images/starwars-logo.png';
import technicLogo from '../../assets/images/theme_images/technic-logo.png';

const themeImageMap = {
  'BrickHeadz': brickheadzLogo,
  'City': cityLogo,
  'Classic': classicLogo,
  'Star Wars': starwarsLogo,
  'Technic': technicLogo,
};

function FilterSidebar({ 
  uniqueThemes, 
  selectedThemes, 
  handleThemeChange, 
  ageRange, 
  setAgeRange, 
  priceRange, 
  setPriceRange, 
  clearFilters,
  setSearchQuery,
  navigate
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Bộ lọc sản phẩm</CardTitle>
          <Button variant="ghost" size="sm" onClick={clearFilters}>Xóa bộ lọc</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-md">Chủ đề/Theme</AccordionTrigger>
            <AccordionContent className="px-1">
              <div className="h-48 overflow-y-auto">
                {uniqueThemes.map(theme => (
                  <div key={theme} className="flex items-center space-x-2 mb-3 mt-1">
                    <Checkbox
                      id={`theme-${theme}`}
                      checked={selectedThemes.includes(theme)}
                      onCheckedChange={(checked) => handleThemeChange(theme, checked)}
                    />
                    <label htmlFor={`theme-${theme}`}>
                      <img src={themeImageMap[theme]} alt={theme} className="h-6 w-auto" />
                    </label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger className="text-md">Độ tuổi/Age</AccordionTrigger>
            <AccordionContent className="px-2">
              <Slider
                className="mt-4"
                defaultValue={ageRange}
                max={100}
                step={1}
                onValueChange={setAgeRange}
              />
              <div className="flex justify-between text-sm mt-2">
                <span>{ageRange[0]}</span>
                <span>{ageRange[1]}</span>
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger className="text-md">Giá tiền/Price</AccordionTrigger>
            <AccordionContent className="px-2">
              <Slider
                className="mt-4"
                defaultValue={priceRange}
                max={25000000}
                step={100000}
                onValueChange={setPriceRange}
              />
              <div className="flex justifsay-between text-sm mt-2">
                <span>{priceRange[0].toLocaleString()} VNĐ</span>
                <span>{priceRange[1].toLocaleString()} VNĐ</span>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

export default FilterSidebar;
