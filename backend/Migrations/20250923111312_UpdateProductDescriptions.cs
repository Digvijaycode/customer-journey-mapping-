using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EshopBackend.Migrations
{
    /// <inheritdoc />
    public partial class UpdateProductDescriptions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 1,
                column: "Description",
                value: "The Samsung Galaxy Watch 6 combines style and technology to offer a comprehensive smartwatch experience. Featuring advanced health monitoring, GPS tracking, and seamless smartphone integration.");

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2,
                column: "Description",
                value: "The iPhone 16 Pro features Apple's most advanced camera system to date, engineered for precision photography and professional-grade video. It is equipped with a triple-lens camera setup, including a 48MP main sensor with advanced computational photography capabilities. The device supports 4K video recording with ProRes and offers exceptional low-light performance. With the powerful A18 Pro chip, users experience lightning-fast performance for demanding applications and games. The titanium design provides durability while maintaining a premium feel. Advanced features include Action Button customization, USB-C connectivity, and up to 29 hours of video playback battery life.");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 1,
                column: "Description",
                value: null);

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: 2,
                column: "Description",
                value: null);
        }
    }
}
