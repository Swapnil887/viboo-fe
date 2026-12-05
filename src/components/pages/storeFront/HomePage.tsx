import HeroBanner from "@/components/storefront/HeroBanner";
import ProductSection from "@/components/storefront/ProductSection";
import PromotionalBanner from "@/components/storefront/PromotionalBanner";
import FeaturedProducts from "@/components/storefront/FeaturedProducts";
import BenefitsSection from "@/components/storefront/BenefitsSection";
import HorizontalCardSection from "@/components/storefront/HorizontalCardSection";

export default function HomePage({ sectionsData, newArrivals }: any) {
    return (
        <div>

            <HeroBanner />
            {sectionsData && sectionsData.length > 0 ? (
                sectionsData.map((section: any, index: number) => (
                    <HorizontalCardSection sectionData={section?.sectionData} headerData={section?.headerData} key={index}
                    />
                )
                )) : null}
            <ProductSection
                products={newArrivals}
                headerTitle="Fresh from Viboo"
                mainTitle="New Arrivals"
                subTitle="The latest little looks they will love."
                viewAllLink="/clothing"
                productLinkPrefix="/products"
            />
            <PromotionalBanner />
            {/* <FeaturedProducts /> */}
            <BenefitsSection />
        </div>
    );
}
